export function formatPrice(amount, symbol = 'Ks') {
  return amount.toLocaleString('en-US') + ' ' + symbol;
}
