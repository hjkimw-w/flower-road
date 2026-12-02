import { hydrateRoot } from 'react-dom/client';
import FlowerValley from '../components/flower-valley';

const container = document.getElementById('flower-road');
if (!container) throw new Error('Flower Road root missing');
hydrateRoot(container, <FlowerValley />);
