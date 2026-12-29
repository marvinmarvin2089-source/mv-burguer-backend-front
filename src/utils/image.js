export const fallback = '/produto-indisponivel.svg';

export function imageProps(value) {
  let src = fallback;
  if (typeof value === 'string' && /^\/demo-images\/[a-f0-9]{64}\.png$/.test(value)) {
    const base = import.meta.env?.VITE_API_URL ||
      (import.meta.env?.DEV ? 'http://localhost:3001' : '');
    if (base) value = new URL(value, base).href;
    if (import.meta.env?.DEV && /^http:\/\/(localhost|127\.0\.0\.1):\d+\/demo-images\//.test(value))
      src = value;
  }
  try {
    const url = new URL(value);
    if (
      url.protocol === 'https:' &&
      !url.username &&
      !url.password &&
      !/^(localhost|127\.|\[::1\])/.test(url.hostname)
    )
      src = url.href;
  } catch {
    // Referência ausente ou inválida em um pedido antigo.
  }
  return {
    src,
    loading: 'lazy',
    onError({ currentTarget }) {
      if (currentTarget.getAttribute('src') !== fallback)
        currentTarget.src = fallback;
    },
  };
}
