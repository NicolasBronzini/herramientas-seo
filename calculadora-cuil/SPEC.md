# 01 · Calculadora de CUIL / CUIT y validador

Seguí `00-base-comun.md` (si no lo tenés: Next.js + Tailwind + TS, español AR, SEO básico, todo en el navegador).

## Keyword principal
"calcular CUIL con DNI" · secundarias: "calcular CUIT", "validar CUIT", "cuál es mi CUIL".

## Qué hace
Dos modos en pestañas:
1. **Calcular**: el usuario ingresa DNI y sexo (masculino / femenino / sociedad) y obtiene el CUIL/CUIT completo con formato `XX-XXXXXXXX-X`.
2. **Validar**: el usuario pega un CUIL/CUIT y la herramienta dice si el dígito verificador es correcto.

## Algoritmo
- Prefijo: masculino `20`, femenino `27`, empresas `30` (también `33` y `34`).
- DNI a 8 dígitos (rellenar con ceros a la izquierda).
- Tomar los 10 dígitos (prefijo + DNI) y multiplicarlos por `[5,4,3,2,7,6,5,4,3,2]`.
- Sumar los productos y calcular `resto = suma mod 11`.
- Dígito verificador:
  - `resto = 0` → `0`
  - `resto = 1` → caso especial: el prefijo pasa a `23` y el dígito es `9` (hombre) o `4` (mujer); recalcular no hace falta.
  - cualquier otro → `11 - resto`
- Validación: recalcular y comparar con el último dígito ingresado; contemplar que un CUIL con prefijo `23` puede ser válido.

## Paso a paso (obligatorio en la UI)
Mostrar una tabla con cada dígito, su multiplicador y el producto, la suma, el resto y cómo se obtuvo el dígito verificador. Un botón "Ver cómo se calculó" que despliega esto.

## UI
- Inputs: DNI (solo números, máx. 8), selector de sexo.
- Resultado grande con botón "Copiar".
- Aviso: "Calcula el número según el algoritmo oficial. No confirma que la persona exista ni que esté registrada en ARCA/ANSES."
- Explicación corta de qué es CUIL, CUIT y CDI y en qué se diferencian (para SEO).

## FAQ sugeridas
¿Qué es el CUIL? · ¿Cuál es la diferencia entre CUIL y CUIT? · ¿Cómo se calcula el dígito verificador? · ¿Por qué mi CUIL empieza con 23? · ¿Dónde consulto mi CUIL oficial? · ¿Sirve para sociedades?

## Pro (lista de espera)
Cálculo masivo: pegar o subir una lista de DNI y descargar un CSV con los CUIL.

## Tests
Casos con CUIL conocidos de ambos sexos, el caso resto 0, el caso resto 1 (prefijo 23) y entradas inválidas.
