/**
 * Format number to Indonesian Rupiah (IDR) format
 * @param {number|string} amount - The amount to format
 * @param {boolean} showSymbol - Whether to show "Rp" prefix (default: true)
 * @returns {string} Formatted currency string (e.g., "Rp 10.000" or "10.000")
 */
export function formatIDR(amount, showSymbol = true) {
  if (amount === null || amount === undefined || amount === '') {
    return showSymbol ? 'Rp 0' : '0'
  }

  // Convert to number
  const num = typeof amount === 'string' ? parseFloat(amount) : amount

  // Check if valid number
  if (isNaN(num)) {
    return showSymbol ? 'Rp 0' : '0'
  }

  // Format with dot as thousand separator
  // Remove decimal places for IDR (no cents)
  const formatted = Math.round(num)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.')

  return showSymbol ? `Rp ${formatted}` : formatted
}

/**
 * Parse IDR formatted string back to number
 * @param {string} formattedAmount - Formatted IDR string (e.g., "Rp 10.000" or "10.000")
 * @returns {number} Parsed number
 */
export function parseIDR(formattedAmount) {
  if (!formattedAmount) return 0
  
  // Remove "Rp" prefix, spaces, and dots
  const cleaned = formattedAmount
    .toString()
    .replace(/Rp/gi, '')
    .replace(/\s/g, '')
    .replace(/\./g, '')
  
  return parseFloat(cleaned) || 0
}

