import { Carousel, type CarouselSlide } from '../../../../src';
import { scene } from '../card/scene';

const SLIDES: CarouselSlide[] = [
  { image: scene('#9cc3f5', '#2f7d4f'), alt: 'Campo verde', title: 'Campanha de inverno', description: 'Até 20% em bebidas quentes.' },
  { image: scene('#f5b49c', '#7d4f2f'), alt: 'Morros ao entardecer', title: 'Frete grátis', description: 'Acima de R$ 300.' },
  { image: scene('#b9a5f5', '#4f2f7d'), alt: 'Céu lilás', title: 'Novo aplicativo', description: 'Peça pelo celular.' },
];

export default function Example() {
  return <Carousel label="Destaques da loja" slides={SLIDES} controls indicators autoplay={false} ratio="16 / 7" />;
}
