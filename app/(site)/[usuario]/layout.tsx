export default function UsuarioLayout({
  children,
  modal,
}: Readonly<{
  children: React.ReactNode;
  modal: React.ReactNode;
}>) {
  return (
    <div className="relative flex flex-1 flex-col">
      {children}
      {modal}
    </div>
  );
}
