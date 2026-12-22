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
}
