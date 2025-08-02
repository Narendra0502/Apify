import './globals.css'

export const metadata = {
  title: 'Apify Integration App',
  description: 'Web app for running Apify actors',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}