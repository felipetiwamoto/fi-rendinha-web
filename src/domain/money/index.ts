const currencyFormatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

/** Todo valor do sistema é inteiro em centavos; o real só aparece na tela. */
export const formatMoney = (cents: number): string => {
	return currencyFormatter.format(cents / 100)
}

/** 35.5 (reais digitados no campo) → 3550 centavos. */
export const reaisToCents = (reais: number): number => {
	return Math.round(reais * 100)
}

export const centsToReais = (cents: number): number => {
	return cents / 100
}
