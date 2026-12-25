#[cfg(kani)]
mod harness {
    use adler2::{adler32_slice, Adler32};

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

    #[kani::proof]
    #[kani::unwind(16)]
    fn adler32_streaming_resume_matches_single_pass() {
        let a: [u8; 2] = kani::any();
        let b: [u8; 2] = kani::any();
        let mut first = Adler32::new();
        first.write_slice(&a);
        let partial = first.checksum();
        let mut resumed = Adler32::from_checksum(partial);
        resumed.write_slice(&b);
        let combined = [a[0], a[1], b[0], b[1]];
        assert_eq!(resumed.checksum(), reference(&combined));
    }
}
