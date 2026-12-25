#[cfg(kani)]
mod harness {
    use rustc_hash::FxHasher;
    use std::hash::Hasher;

    #[kani::proof]
    fn with_seed_finish_rotates_seed() {
        let seed: usize = kani::any();
        let hasher = FxHasher::with_seed(seed);
        assert_eq!(hasher.finish(), seed.rotate_left(26) as u64);
    }

    #[kani::proof]
    fn default_finish_is_zero() {
        assert_eq!(FxHasher::default().finish(), 0u64);
    }
}
