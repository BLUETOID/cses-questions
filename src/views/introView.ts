import { renderMathInContainer } from '../math';
import { buildListHash } from '../router';
import type { CsesDataset } from '../types';

export function renderIntroView(dataset: CsesDataset): HTMLElement {
  document.title = 'CSES - Introduction';
  document.body.className = 'norm-width';

  const skeleton = document.createElement('div');
  skeleton.className = 'skeleton';

  const navigation = document.createElement('div');
  navigation.className = 'navigation';

  const titleBlock = document.createElement('div');
  titleBlock.className = 'title-block';

  const h3 = document.createElement('h3');
  const backLink = document.createElement('a');
  backLink.href = buildListHash();
  backLink.textContent = 'CSES Problem Set';
  h3.appendChild(backLink);

  const h1 = document.createElement('h1');
  h1.textContent = 'Introduction';

  titleBlock.appendChild(h3);
  titleBlock.appendChild(h1);
  navigation.appendChild(titleBlock);
  skeleton.appendChild(navigation);

  const wrapper = document.createElement('div');
  wrapper.className = 'content-wrapper';

  const content = document.createElement('div');
  content.className = 'content';

  const md = document.createElement('div');
  md.className = 'md';
  md.innerHTML = dataset.introHtml;
  renderMathInContainer(md);

  content.appendChild(md);
  wrapper.appendChild(content);
  skeleton.appendChild(wrapper);

  return skeleton;
}
