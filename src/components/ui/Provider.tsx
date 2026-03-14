"use client";

import { ChakraProvider } from "@chakra-ui/react";
import { PREF_KEYS } from "../../constant/PreferenceKeys";
import financeAppTheme from "../../themes/theme";
import { ColorModeProvider, type ColorModeProviderProps } from "./color-mode";

export function Provider(props: ColorModeProviderProps) {
  return (
    <ChakraProvider value={financeAppTheme}>
      <ColorModeProvider storageKey={PREF_KEYS.theme} {...props} />
    </ChakraProvider>
  );
}
