export const metadata = { title: 'Waterlily Survey' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <div className="max-w-3xl mx-auto p-6">
          <header className="py-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold">Waterlily Survey</h1>
            <a className="text-sm underline" href="/login">Login</a>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
