import { useState } from 'react';
import E from '@/components/locale/LocaleElement';
import DesignSelect from '@/components/ui/DesignSelect';
import { getProductPhotograph } from '@/lib/catalog/photography';
import { getEquipmentIcon } from '@/lib/catalog/models/iconMap';
import { getEquipmentConstructionChoice, getEquipmentConstructionChoices } from '@/lib/catalog/models/transformerExecutionChoices';
import { getEquipmentVisual } from '@/lib/catalog/models/visualMap';
import EquipmentModel from './EquipmentModel';
import ProductIcon from './ProductIcon';
import ProductPhotograph from './ProductPhotograph';

// The photo and the 3D model of the equipment type, or the type icon when there is neither.
export default function ProductPhotoVisual({ product }) {
  const [choiceId, setChoiceId] = useState('');
  const photo = getProductPhotograph(product);
  // Some records cover several constructions: the visitor picks one, nothing is assumed.
  const choices = getEquipmentConstructionChoices(product);
  const choice = getEquipmentConstructionChoice(product, choiceId);
  const type = choice?.geometryType || getEquipmentVisual(product).type;
  const icon = choice ? { type: choice.iconType, reason: choice.reason } : getEquipmentIcon(product);
  const model = type && type !== 'equipment';
  return <div className="product-visual-stack">
    {photo && <ProductPhotograph product={product} caption={false}/>}
    {choices.length > 0 && <label className="catalog-field"><E>Конструкция для просмотра</E>
      <DesignSelect aria-label="Конструкция для просмотра" value={choice?.id || ''} onChange={event => setChoiceId(event.target.value)}>
        <option value="">Выберите исполнение</option>
        {choices.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
      </DesignSelect>
    </label>}
    {model && <EquipmentModel key={choice?.id || product.id} type={type} previewIconType={icon.type} previewIconReason={icon.reason}/>}
    {!photo && !model && <div className="product-visual"><ProductIcon product={product} size={160}/></div>}
  </div>;
}
