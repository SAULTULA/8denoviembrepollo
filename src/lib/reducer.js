import { newAverageCost, round3, totalStock } from './calc.js';

const uid = () => crypto.randomUUID();

const changeVariant = (products, productId, variantId, fn) =>
  products.map((p) =>
    p.id !== productId
      ? p
      : { ...p, variants: p.variants.map((v) => (v.id === variantId ? fn(v) : v)) },
  );

export function reducer(state, action) {
  switch (action.type) {
    case 'import':
      return action.state;

    case 'settings':
      return { ...state, settings: { ...state.settings, ...action.value } };

    case 'product/save': {
      const p = action.product;
      const exists = state.products.some((x) => x.id === p.id);
      return {
        ...state,
        products: exists
          ? state.products.map((x) => (x.id === p.id ? p : x))
          : [...state.products, { ...p, id: p.id || uid() }],
      };
    }

    case 'product/delete':
      return { ...state, products: state.products.filter((p) => p.id !== action.id) };

    case 'stock/set':
      return {
        ...state,
        products: changeVariant(state.products, action.productId, action.variantId, (v) => ({
          ...v,
          stock: round3(action.value),
        })),
      };

    case 'sale/add': {
      let products = state.products;
      for (const it of action.sale.items) {
        products = changeVariant(products, it.productId, it.variantId, (v) => ({
          ...v,
          stock: round3(v.stock - it.qty),
        }));
      }
      return { ...state, products, sales: [action.sale, ...state.sales] };
    }

    case 'sale/delete': {
      const sale = state.sales.find((s) => s.id === action.id);
      if (!sale) return state;
      let products = state.products;
      for (const it of sale.items) {
        products = changeVariant(products, it.productId, it.variantId, (v) => ({
          ...v,
          stock: round3(v.stock + it.qty),
        }));
      }
      return { ...state, products, sales: state.sales.filter((s) => s.id !== action.id) };
    }

    case 'purchase/add': {
      const pu = action.purchase;
      const products = state.products.map((p) => {
        if (p.id !== pu.productId) return p;
        return {
          ...p,
          cost: newAverageCost(totalStock(p), p.cost, pu.qty, pu.unitCost),
          variants: p.variants.map((v) =>
            v.id === pu.variantId ? { ...v, stock: round3(v.stock + pu.qty) } : v,
          ),
        };
      });
      return { ...state, products, purchases: [pu, ...state.purchases] };
    }

    case 'purchase/delete': {
      const pu = state.purchases.find((x) => x.id === action.id);
      if (!pu) return state;
      return {
        ...state,
        products: changeVariant(state.products, pu.productId, pu.variantId, (v) => ({
          ...v,
          stock: round3(v.stock - pu.qty),
        })),
        purchases: state.purchases.filter((x) => x.id !== action.id),
      };
    }

    case 'expense/add':
      return { ...state, expenses: [action.expense, ...state.expenses] };

    case 'expense/delete':
      return { ...state, expenses: state.expenses.filter((e) => e.id !== action.id) };

    default:
      return state;
  }
}
