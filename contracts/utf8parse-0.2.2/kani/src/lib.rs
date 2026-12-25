#[cfg(kani)]
mod harness {
    use utf8parse::{Parser, Receiver};

    #[derive(Default)]
    struct Collector {
        last: u32,
        emitted: usize,
        invalid: usize,
    }

    impl Receiver for Collector {
        fn codepoint(&mut self, c: char) {
            self.last = c as u32;
            self.emitted += 1;
        }

        fn invalid_sequence(&mut self) {
            self.invalid += 1;
        }
    }

    #[kani::proof]
    #[kani::unwind(10)]
    fn ascii_four_bytes_emit_identically_and_return_to_ground() {
        let bytes: [u8; 4] = kani::any();
        kani::assume(
            bytes[0] < 0x80 && bytes[1] < 0x80 && bytes[2] < 0x80 && bytes[3] < 0x80,
        );
        let mut parser = Parser::new();
        let mut collector = Collector::default();
        let mut i = 0usize;
        while i < 4 {
            parser.advance(&mut collector, bytes[i]);
            assert_eq!(collector.last, u32::from(bytes[i]));
            assert_eq!(collector.emitted, i + 1);
            assert_eq!(collector.invalid, 0);
            i += 1;
        }
        assert_eq!(parser, Parser::new());
    }
}
