#[cfg(kani)]
mod harness {
    use colorchoice::ColorChoice;

    #[kani::proof]
    fn global_choice_roundtrips_all_variants() {
        assert_eq!(ColorChoice::global(), ColorChoice::Auto);

        ColorChoice::AlwaysAnsi.write_global();
        assert_eq!(ColorChoice::global(), ColorChoice::AlwaysAnsi);

        ColorChoice::Always.write_global();
        assert_eq!(ColorChoice::global(), ColorChoice::Always);

        ColorChoice::Never.write_global();
        assert_eq!(ColorChoice::global(), ColorChoice::Never);

        ColorChoice::Auto.write_global();
        assert_eq!(ColorChoice::global(), ColorChoice::Auto);
    }
}
