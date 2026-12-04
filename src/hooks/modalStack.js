// Pilha dos modais abertos: com um modal aberto por cima de outro (README
// dentro do modal de projeto), só o de cima reage a Esc e prende o Tab.

export const createModalStack = () => {
  const entries = [];
  return {
    push() {
      const token = Symbol('modal');
      entries.push(token);
      return token;
    },
    remove(token) {
      const index = entries.indexOf(token);
      if (index !== -1) entries.splice(index, 1);
    },
    isTop(token) {
      return entries.length > 0 && entries[entries.length - 1] === token;
    }
  };
};

export const modalStack = createModalStack();
