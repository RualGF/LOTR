# Generador Interactivo de Personajes — El Señor de los Anillos (MERP)

Generador interactivo de personajes y gestor de hojas de personaje oficiales **RS-1** para **El Señor de los Anillos, el juego de rol de la Tierra Media** (ICE / Joc Internacional, 1ª Edición en castellano).

Permite crear personajes paso a paso, realizar tiradas de dados oficiales (1d100), calcular automáticamente bonificaciones según las tablas del manual y exportar las fichas como **archivos y diccionarios nativos de Python (`.py`)** con comentarios explicativos.

---

## 🚀 Inicio Rápido

El proyecto cuenta con un entorno virtual aislado `.venv` y no requiere librerías externas pesadas.

### 1. Activar el entorno virtual

```bash
source .venv/bin/activate
```

### 2. Iniciar el servidor local

```bash
python3 servidor.py
```

Por defecto, se iniciará en el puerto **8080**:
👉 Abre en tu navegador: **[http://localhost:8080](http://localhost:8080)**

---

## 📜 Características y Flujo de Creación

1. **Paso I: Concepto y Raza (Tabla BT-3)**
   - Elige entre las razas oficiales: *Dúnedain, Hombres Comunes, Hombres de los Bosques, Rohirrim, Elfos Noldor, Sindar, Silvanos, Medio elfos, Enanos, Hobbits, Woses, Umli...*
   - Modificadores raciales aplicados en tiempo real a características, Tiradas de Resistencia (TR) e idiomas iniciales.

2. **Paso II: Profesión (Tabla BT-6)**
   - *Guerrero, Explorador, Montaraz, Mago, Animista, Bardo*.
   - Define la característica principal, el Dominio de la magia (Canalización o Esencia) y las bonificaciones por nivel.

3. **Paso III: Generación de Características (Tablas BT-1 y BT-3)**
   - **Tirador de Dados (1d100):** Tira 6 puntuaciones entre 20 y 100 ignorando resultados menores a 20 según la sección 3.4 del manual.
   - **Regla del 90:** Sustituye automáticamente por 90 la característica principal de la profesión si tu tirada fue inferior.
   - Cálculo automático de bonificaciones (BT-1) y Puntos de Poder (PP).
   - Generación de Apariencia (1d100 + bono de Presencia).

4. **Paso IV: Habilidades y Puntos de Desarrollo (CGT-4 y BT-4)**
   - Distribución de puntos por categorías: Movimiento y Maniobra, Armas, Generales, Subterfugio, Mágicas.
   - Cálculo del Total = Bonificación por Grado (BT-4) + Característica + Profesión + Objeto/Especial.
   - Selección de Listas de Sortilegios aprendidas.

5. **Paso V: Combate, Vida y Equipo**
   - **Puntos de Vida (PV):** Tiradas de 1d10 por cada grado en Desarrollo Físico + Bono CON + 5 base.
   - **Bonificación Defensiva (BD):** Agilidad + Escudo (+25) + Armadura.
   - Penalización de percepción por yelmo (-5).

6. **Paso VI: Hoja Oficial RS-1 (Página 196)**
   - Reproducción fiel y elegante de la hoja de personaje oficial del manual de Joc Internacional.
   - **Guardar en `personajes/`:** Guarda directamente un archivo `.py` en el proyecto.
   - **Descargar `.py`:** Descarga el archivo Python a tu ordenador.
   - **Imprimir / Guardar como PDF:** Estilos `@media print` optimizados para imprimir la ficha limpia en formato A4/Carta.

---

## 🐍 Fichas en Diccionarios de Python (Sin JSON)

Cada personaje se guarda como un archivo `.py` limpio, estructurado y documentado dentro de la carpeta `personajes/` (por ejemplo, [varak_tanuk.py](file:///home/raulgf/Proyectos/LOTR/personajes/varak_tanuk.py)).

### Ejemplo de uso directo en Python:

```python
from personajes.varak_tanuk import varak_tanuk

print(varak_tanuk["datos_generales"]["nombre"])  # Varak Tanuk
print(varak_tanuk["combate"]["puntos_vida"])     # 49 PV
print(varak_tanuk["habilidades"]["armas"]["de_filo"]["total"])  # +62 BO
```

También puedes ejecutar cualquier ficha guardada directamente desde la terminal:

```bash
python3 personajes/varak_tanuk.py
```

---

## 📁 Estructura del Proyecto

```
LOTR/
├── .venv/                      # Entorno virtual de Python
├── .gitignore                  # Exclusiones de Git
├── README.md                   # Documentación de uso
├── servidor.py                 # Servidor HTTP local con endpoints REST
├── merp/                       # Motor de reglas oficiales
│   ├── reglas.py               # Tablas BT-1, BT-3, BT-4, BT-6, CGT-4, etc.
│   └── exportador_python.py    # Formateador de personajes en código Python con comentarios
├── personajes/                 # Directorio donde se guardan las fichas en Python
│   ├── varak_tanuk.py          # Ficha del personaje de ejemplo del manual (pág. 38)
│   └── aragorn.py
└── web/                        # Interfaz gráfica (HTML5 / Vanilla CSS / Vanilla JS)
    ├── index.html              # Asistente por pasos y visualizador RS-1
    ├── css/
    │   └── styles.css          # Estética temática de pergamino de la Tierra Media
    └── js/
        ├── reglas.js           # Reglas y tablas para reactividad instantánea
        ├── dados.js            # Simulador de dados (1d100 / 1d10) con sonido y animación
        └── app.js              # Controlador principal y sincronizador
```
