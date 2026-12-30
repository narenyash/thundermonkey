import { useShop } from '../ShopContext.jsx';

export default function AddButton({ name, price }) {
  const { list, setQty, setListOpen } = useShop();
  const added = list.some(i => i.name === name);
  return (
    <button className={`btn main${added ? ' added' : ''}`} onClick={() => (added ? setListOpen(true) : setQty(name, price || 0, 1))}>
      {added ? 'Added to my list' : 'Add to my list'}
    </button>
  );
}
