# Revisión del contenido académico

Se revisaron las 32 páginas del PDF original. Las páginas 1–4 contienen el prólogo, el índice y la introducción preliminar. El capítulo de la web cubre las páginas 5–32, con nueve apartados, cuatro ejemplos resueltos y 16 ejercicios propuestos.

## Observaciones del original

- **Páginas 3 y 27–32.** El índice del PDF termina en la distribución hipergeométrica. El contenido de las páginas 27–32 desarrolla Poisson. En la guía se registra como 1.3.4.
- **Página 5.** La introducción presenta la suma de probabilidades puntuales igual a uno sin explicitar su alcance. En la guía se indica que esta condición corresponde a las distribuciones discretas. El apartado sobre variables continuas conserva el tratamiento mediante intervalos del PDF.
- **Páginas 7 y 9–30.** Se restauraron los espacios en palabras unidas por la extracción y se reconstruyeron sumatorias, combinaciones, exponentes y operadores de asignación a partir de la composición del PDF.
- **Página 19.** En el ejercicio 3 de la multinomial, los incisos llaman «atracciones familiares» a la categoría «espectáculos familiares» del enunciado. La solución usa la probabilidad 0.25 de esa categoría.

## Resultados comprobados en R

- **Páginas 9–12 · Binomial.** 0.227306067504, 0.972686429855 y 0.887034868187.
- **Páginas 15–18 · Multinomial y marginales binomiales.** 0.085050000, 0.089843750 y 0.738197504.
- **Páginas 22–25 · Hipergeométrica.** 0.2879728966685, 0.6335403726708 y 0.0784867306606.
- **Páginas 28–30 · Poisson.** 0.6321205588286 y 0.0111089965382.

Los resultados coinciden con el redondeo publicado en el PDF.

Se ejecutaron los 23 bloques de R de los ejemplos resueltos. Las fórmulas manuales y las funciones directas coinciden para todos los incisos.

También se ejecutaron los 16 bloques de R habilitados desde «Ver solución». Sus 48 resultados coinciden con el desarrollo matemático de los ejercicios propuestos.
