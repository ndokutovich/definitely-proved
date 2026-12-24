#[cfg(kani)]
mod harness {
    use fnv::FnvHasher;
    use std::hash::Hasher;

    fn reference(bytes: &[u8]) -> u64 {
        let mut hash: u64 = 0xcbf29ce484222325;
        for &byte in bytes {
            hash ^= u64::from(byte);
            hash = hash.wrapping_mul(0x100000001b3);
        }
        hash
    }

    #[kani::proof]
    #[kani::unwind(10)]
    fn fnv1a_4_matches_definition() {
        let bytes: [u8; 4] = kani::any();
        let mut hasher = FnvHasher::default();
        hasher.write(&bytes);
        assert_eq!(hasher.finish(), reference(&bytes));
    }
}
