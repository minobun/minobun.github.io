import { fonts } from '@/lib/fonts';
import { ChakraProvider, createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';
import type { AppProps } from "next/app";

const config = defineConfig({
  theme: {
    tokens: {
      fonts: {
        heading: { value: 'var(--font-zen)' },
        body: { value: 'var(--font-zen)' },
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <style jsx global>
        {`
        :root {
          --font-zen: ${fonts.zen.style.fontFamily}
        }
      `}
      </style>
      <ChakraProvider value={system}>
        <Component {...pageProps} />
      </ChakraProvider>
    </>
  )
}
