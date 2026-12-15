// India Post 2-digit / 3-digit pincode prefix -> State/UT mapping
export function statesForPincode(pincode) {
  const pin = String(pincode || '').trim();
  if (!/^[1-9][0-9]{5}$/.test(pin)) return [];

  const p2 = Number(pin.slice(0, 2));
  const p3 = Number(pin.slice(0, 3));

  if (p3 === 160) return ['Chandigarh', 'Punjab'];
  if (p3 === 194) return ['Ladakh', 'Jammu and Kashmir'];
  if (p3 === 396) return ['Dadra and Nagar Haveli and Daman and Diu', 'Gujarat'];
  if (p3 === 403) return ['Goa'];
  if (p3 === 605 || p3 === 609) return ['Puducherry', 'Tamil Nadu'];
  if (p3 === 682) return ['Lakshadweep', 'Kerala'];
  if (p3 === 737) return ['Sikkim'];
  if (p3 === 744) return ['Andaman and Nicobar Islands'];

  if (p2 === 11) return ['Delhi'];
  if (p2 === 12 || p2 === 13) return ['Haryana'];
  if (p2 >= 14 && p2 <= 16) return ['Punjab'];
  if (p2 === 17) return ['Himachal Pradesh'];
  if (p2 === 18 || p2 === 19) return ['Jammu and Kashmir'];
  if ((p3 >= 244 && p3 <= 249) || p3 === 262 || p3 === 263) {
    return ['Uttarakhand', 'Uttar Pradesh'];
  }
  if (p2 >= 20 && p2 <= 28) return ['Uttar Pradesh'];
  if (p2 >= 30 && p2 <= 34) return ['Rajasthan'];
  if (p2 >= 36 && p2 <= 39) return ['Gujarat'];
  if (p2 >= 40 && p2 <= 44) return ['Maharashtra'];
  if (p2 >= 45 && p2 <= 48) return ['Madhya Pradesh'];
  if (p2 === 49) return ['Chhattisgarh'];
  if (p2 === 50) return ['Telangana'];
  if (p2 >= 51 && p2 <= 53) return ['Andhra Pradesh'];
  if (p2 >= 56 && p2 <= 59) return ['Karnataka'];
  if (p2 >= 60 && p2 <= 64) return ['Tamil Nadu'];
  if (p2 >= 67 && p2 <= 69) return ['Kerala'];
  if (p2 >= 70 && p2 <= 74) return ['West Bengal'];
  if (p2 >= 75 && p2 <= 77) return ['Odisha'];
  if (p2 === 78) return ['Assam'];
  if (p2 === 79) {
    return ['Arunachal Pradesh', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Tripura', 'Assam'];
  }
  if (p3 >= 814 && p3 <= 835) return ['Jharkhand', 'Bihar'];
  if (p2 >= 80 && p2 <= 85) return ['Bihar'];

  return [];
}

export function isPincodeMatchingState(pincode, state) {
  if (!state) return true;
  const expected = statesForPincode(pincode);
  if (expected.length === 0) return true;
  return expected.includes(state);
}
