#[cfg(kani)]
mod harness {
    use adler2::adler32_slice;

    fn reference(data: &[u8]) -> u32 {
        let mut a: u32 = 1;
        let mut b: u32 = 0;
        for &byte in data {
            a = (a + u32::from(byte)) % 65521;
            b = (b + a) % 65521;
        }
        (b << 16) | a
    }

    #[kani::proof]
    #[kani::unwind(12)]
    fn adler32_4_matches_definition() {
        let data: [u8; 4] = kani::any();
        assert_eq!(adler32_slice(&data), reference(&data));
    }
}
