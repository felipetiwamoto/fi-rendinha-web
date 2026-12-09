export type StepsBarComponentProps = {
	steps: string[]
	/** Índice da etapa atual; as anteriores aparecem como feitas. */
	current: number
	/** A etapa atual parou (recusa, cancelamento): fica vermelha e as seguintes somem. */
	stopped?: boolean
}
