// Used only by the sandboxed demo. A fresh frame receives a new example
// when the learner switches stops. Nothing here can access a collection.
export const open = async () => window.example
export const save = () => {}
export const recoveryTime = () => null
export const readRecovery = async () => window.alternate
export const changeCollection = async () => {}
