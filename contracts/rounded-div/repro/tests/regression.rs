use rounded_div::{
    rounded_div_u128, rounded_div_u16, rounded_div_u32, rounded_div_u64, rounded_div_u8,
    rounded_div_usize,
};

#[test]
fn u32_upper_half_divisor_rounds_up() {
    let dividend = 1u32 << 31;
    let divisor = dividend + 1;
    assert_eq!(rounded_div_u32(dividend, divisor), 1);
}

#[test]
fn u8_upper_half_divisor_rounds_up() {
    let dividend = 1u8 << 7;
    let divisor = dividend + 1;
    assert_eq!(rounded_div_u8(dividend, divisor), 1);
}

#[test]
fn u16_upper_half_divisor_rounds_up() {
    let dividend = 1u16 << 15;
    let divisor = dividend + 1;
    assert_eq!(rounded_div_u16(dividend, divisor), 1);
}

#[test]
fn u64_upper_half_divisor_rounds_up() {
    let dividend = 1u64 << 63;
    let divisor = dividend + 1;
    assert_eq!(rounded_div_u64(dividend, divisor), 1);
}

#[test]
fn u128_upper_half_divisor_rounds_up() {
    let dividend = 1u128 << 127;
    let divisor = dividend + 1;
    assert_eq!(rounded_div_u128(dividend, divisor), 1);
}

#[test]
fn usize_upper_half_divisor_rounds_up() {
    let dividend = 1usize << (usize::BITS - 1);
    let divisor = dividend + 1;
    assert_eq!(rounded_div_usize(dividend, divisor), 1);
}
