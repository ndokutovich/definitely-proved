#[cfg(kani)]
mod harness {
    use ipnet::Ipv4Net;
    use std::net::Ipv4Addr;

    #[inline]
    fn mask(prefix_len: u8) -> u32 {
        if prefix_len == 0 {
            0
        } else {
            u32::MAX << (32 - prefix_len)
        }
    }

    #[kani::proof]
    fn ipv4_contains_addr_matches_mask() {
        let addr: u32 = kani::any();
        let prefix_len: u8 = kani::any();
        kani::assume(prefix_len <= 32);
        let net = Ipv4Net::new(Ipv4Addr::from(addr), prefix_len).unwrap();
        let other: u32 = kani::any();
        let expected = (addr & mask(prefix_len)) == (other & mask(prefix_len));
        assert_eq!(net.contains(&Ipv4Addr::from(other)), expected);
    }

    #[kani::proof]
    fn ipv4_contains_net_matches_mask() {
        let a_addr: u32 = kani::any();
        let a_prefix: u8 = kani::any();
        let b_addr: u32 = kani::any();
        let b_prefix: u8 = kani::any();
        kani::assume(a_prefix <= 32);
        kani::assume(b_prefix <= 32);
        let a = Ipv4Net::new(Ipv4Addr::from(a_addr), a_prefix).unwrap();
        let b = Ipv4Net::new(Ipv4Addr::from(b_addr), b_prefix).unwrap();
        let expected = b_prefix >= a_prefix
            && (b_addr & mask(a_prefix)) == (a_addr & mask(a_prefix));
        assert_eq!(a.contains(&b), expected);
    }

    #[kani::proof]
    fn ipv4_network_broadcast_netmask_match_prefix() {
        let addr: u32 = kani::any();
        let prefix_len: u8 = kani::any();
        kani::assume(prefix_len <= 32);
        let net = Ipv4Net::new(Ipv4Addr::from(addr), prefix_len).unwrap();
        let m = mask(prefix_len);
        assert_eq!(u32::from(net.netmask()), m);
        assert_eq!(u32::from(net.hostmask()), !m);
        assert_eq!(u32::from(net.network()), addr & m);
        assert_eq!(u32::from(net.broadcast()), addr | !m);
    }
}
