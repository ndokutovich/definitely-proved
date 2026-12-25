#[cfg(kani)]
mod harness {
    use byteorder::{BigEndian, ByteOrder, LittleEndian};

    #[kani::proof]
    fn read_u32_matches_from_be_bytes() {
        let bytes: [u8; 4] = kani::any();
        assert_eq!(BigEndian::read_u32(&bytes), u32::from_be_bytes(bytes));
    }

    #[kani::proof]
    fn write_u32_matches_to_be_bytes() {
        let value: u32 = kani::any();
        let mut bytes = [0u8; 4];
        BigEndian::write_u32(&mut bytes, value);
        assert_eq!(bytes, value.to_be_bytes());
    }

    #[kani::proof]
    fn read_u32_matches_from_le_bytes() {
        let bytes: [u8; 4] = kani::any();
        assert_eq!(LittleEndian::read_u32(&bytes), u32::from_le_bytes(bytes));
    }

    #[kani::proof]
    fn write_u32_matches_to_le_bytes() {
        let value: u32 = kani::any();
        let mut bytes = [0u8; 4];
        LittleEndian::write_u32(&mut bytes, value);
        assert_eq!(bytes, value.to_le_bytes());
    }
}
