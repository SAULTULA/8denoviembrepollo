const id = () => crypto.randomUUID();
const v = (name) => ({ id: id(), name, stock: 0 });

/** Productos iniciales según los afiches del negocio. */
export function seed() {
  return {
    settings: {
      businessName: '8 de Noviembre',
      address: 'Diagonal al tanque de agua',
      phone: '',
      footer: '¡Gracias por tu compra!',
      pin: '1956',
    },
    products: [
      {
        id: id(), name: 'Marciano cremoso', unit: 'u', price: 1500, cost: 0, minStock: 5,
        variants: [v('Chocolate Oreo'), v('Banana con dulce de leche')],
      },
      {
        id: id(), name: 'Marciano de agua', unit: 'u', price: 500, cost: 0, minStock: 10,
        variants: [v('Galáctico con malvaviscos'), v('Mango'), v('Ananá'), v('Uva')],
      },
      { id: id(), name: 'Pollo trozado', unit: 'kg', price: 5000, cost: 0, minStock: 2, variants: [v('')] },
      { id: id(), name: 'Pollo entero', unit: 'kg', price: 5000, cost: 0, minStock: 2, variants: [v('')] },
      { id: id(), name: 'Milanesas', unit: 'kg', price: 9000, cost: 0, minStock: 2, variants: [v('')] },
      { id: id(), name: 'Hielo en botella', unit: 'u', price: 1000, cost: 0, minStock: 5, variants: [v('')] },
    ],
    sales: [],
    purchases: [],
    expenses: [],
  };
}
