#[cfg(kani)]
mod harness {
    use strsim::{hamming, StrSimError};

    fn as_str(bytes: &[u8]) -> &str {
        // The harness assumes every byte is ASCII before calling this helper.
        unsafe { std::str::from_utf8_unchecked(bytes) }
    }

    #[kani::proof]
    #[kani::unwind(10)]
    fn hamming_ascii_equal_length_matches_mismatches() {
        let a: [u8; 4] = kani::any();
        let b: [u8; 4] = kani::any();
        kani::assume(
            a[0] < 0x80 && a[1] < 0x80 && a[2] < 0x80 && a[3] < 0x80 &&
            b[0] < 0x80 && b[1] < 0x80 && b[2] < 0x80 && b[3] < 0x80,
        );
        let mut expected = 0usize;
        let mut i = 0usize;
        while i < 4 {
            if a[i] != b[i] {
                expected += 1;
            }
            i += 1;
        }
        assert_eq!(hamming(as_str(&a), as_str(&b)), Ok(expected));
    }

    #[kani::proof]
    #[kani::unwind(10)]
    fn hamming_ascii_different_length_is_error() {
        let a: [u8; 4] = kani::any();
        let b: [u8; 3] = kani::any();
        kani::assume(
            a[0] < 0x80 && a[1] < 0x80 && a[2] < 0x80 && a[3] < 0x80 &&
            b[0] < 0x80 && b[1] < 0x80 && b[2] < 0x80,
        );
        assert_eq!(
            hamming(as_str(&a), as_str(&b)),
            Err(StrSimError::DifferentLengthArgs)
        );
    }
}
