export const pageHead = (titulo: string, descricao: string) => ({
  meta: [
    { title: `${titulo} · CenterPay` },
    { name: "description", content: descricao },
    { property: "og:title", content: `${titulo} · CenterPay` },
    { property: "og:description", content: descricao },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ],
});
