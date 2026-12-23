import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { fallback, imageProps } from '../utils/image';

const keyFor = ({ id, name }) =>
  JSON.stringify([id, name?.trim?.().toLowerCase()]);

let catalog;
let expires = 0;
function currentImages() {
  if (!catalog || Date.now() >= expires) {
    expires = Date.now() + 60000;
    catalog = api
      .get('/products')
      .then(
        ({ data }) =>
          new Map(data.map((item) => [keyFor(item), imageProps(item.url).src])),
      )
      .catch(() => new Map());
  }
  return catalog;
}

export function OrderImage({ product, as: Image }) {
  const original = imageProps(product.url).src;
  const [failed, setFailed] = useState(null);
  const [replacement, setReplacement] = useState(null);
  const needsCatalog = original === fallback || failed === original;
  const id = product.id;
  const key = keyFor(product);

  useEffect(() => {
    if (!needsCatalog || !Number.isSafeInteger(id)) return;
    let active = true;
    currentImages().then((images) => {
      const src = images.get(key);
      if (active && src && src !== original) setReplacement({ key, src });
    });
    return () => {
      active = false;
    };
  }, [needsCatalog, id, original, key]);

  const src = needsCatalog
    ? replacement?.key === key
      ? replacement.src
      : fallback
    : original;
  return (
    <Image
      src={src}
      alt={product.name}
      loading="lazy"
      onError={
        needsCatalog ? imageProps(null).onError : () => setFailed(original)
      }
    />
  );
}
