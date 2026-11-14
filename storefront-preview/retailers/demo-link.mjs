const introduction = new URLSearchParams(location.search);

// Keep the original retailer attribution when an introduction link opens this page.
for (const link of document.querySelectorAll('[data-demo]')) {
  const demo = new URL(link.href);
  for (const parameter of ['retailerLink', 'source']) {
    const value = introduction.get(parameter);
    if (value) demo.searchParams.set(parameter, value);
  }
  link.href = demo.href;
}
