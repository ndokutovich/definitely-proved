#[cfg(kani)]
mod harness {
    #[kani::proof]
    #[kani::unwind(24)]
    fn hex_encode_decode_roundtrip_4() {
        let input: [u8; 4] = kani::any();
        let mut encoded = [0u8; 8];
        hex::encode_to_slice(input, &mut encoded).unwrap();
        let mut decoded = [0u8; 4];
        hex::decode_to_slice(encoded, &mut decoded).unwrap();
        assert_eq!(decoded, input);
    }

    #[kani::proof]
    #[kani::unwind(20)]
    fn hex_encode_4_matches_lowercase() {
        let input: [u8; 4] = kani::any();
        let mut encoded = [0u8; 8];
        hex::encode_to_slice(input, &mut encoded).unwrap();
        let digits = b"0123456789abcdef";
        let mut expected = [0u8; 8];
        let mut i = 0usize;
        while i < 4 {
            expected[2 * i] = digits[(input[i] >> 4) as usize];
            expected[2 * i + 1] = digits[(input[i] & 0x0f) as usize];
            i += 1;
        }
        assert_eq!(encoded, expected);
    }
}
