#[test]
fn sum_contract() {
    for first in 1..=1000 {
        for second in 1..=1000 {
            assert_eq!(agent_days::combine(first, second), first + second);
        }
    }
}
