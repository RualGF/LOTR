"""
Generador de archivos Python (.py) para personajes de MERP.
Genera un script/módulo limpio, con comentarios explicativos y sintaxis idiomática de Python.
"""
import json

def exportar_personaje_a_codigo_python(pj: dict) -> str:
    """Convierte el diccionario de un personaje a un archivo Python con comentarios detallados."""
    datos = pj.get("datos_generales", {})
    nombre = datos.get("nombre", "Aventurero")
    raza = datos.get("raza", "Humano")
    profesion = datos.get("profesion", "Guerrero")
    nivel = datos.get("nivel", 1)

    nombre_var = nombre.lower().replace(" ", "_").replace("-", "_")
    if not nombre_var.isidentifier():
        nombre_var = "personaje"

    lineas = [
        f'# {nombre_var}.py',
        f'# Hoja de Personaje de El Señor de los Anillos',
        f'# Generado para: {nombre} ({raza} {profesion}, Nivel {nivel})',
        '',
        f'{nombre_var} = {{',
        '    # ==========================================================',
        '    # DATOS GENERALES',
        '    # ==========================================================',
        '    "datos_generales": {',
        f'        "nombre": "{nombre}",',
        f'        "raza": "{raza}",',
        f'        "profesion": "{profesion}",',
        f'        "nivel": {nivel},',
        f'        "puntos_experiencia": {datos.get("puntos_experiencia", 10000)},',
        f'        "estatura": "{datos.get("estatura", "1,80 m")}",',
        f'        "peso": "{datos.get("peso", "80 kg")}",',
        f'        "pelo": "{datos.get("pelo", "Castaño")}",',
        f'        "ojos": "{datos.get("ojos", "Marrones")}",',
        f'        "actitud": "{datos.get("actitud", "Resuelta")}",',
        f'        "especial": "{datos.get("especial", "")}",',
        f'        "sexo": "{datos.get("sexo", "H")}",',
        '        "idiomas": {',
    ]

    idiomas_raw = datos.get("idiomas") or pj.get("idiomas", {})
    if isinstance(idiomas_raw, list):
        for item in idiomas_raw:
            if isinstance(item, dict) and item.get("nombre") and item.get("nombre").strip():
                lineas.append(f'            "{item["nombre"]}": {item.get("grado", 0)},  # Grado {item.get("grado", 0)}')
    elif isinstance(idiomas_raw, dict):
        for idioma, grado in idiomas_raw.items():
            lineas.append(f'            "{idioma}": {grado},  # Grado {grado}')

    lineas.extend([
        '        },',
        '    },',
        '',
        '    # ==========================================================',
        '    # CARACTERÍSTICAS (FUE, AGI, CON, INT, I, PRE, APA)',
        '    # ==========================================================',
        '    "caracteristicas": {',
    ])

    caracs = pj.get("caracteristicas", {})
    for c_nombre in ["fuerza", "agilidad", "constitucion", "inteligencia", "intuicion", "presencia"]:
        c = caracs.get(c_nombre, {})
        if isinstance(c, (int, float)):
            val = int(c)
            bono_norm = 0
            mod = 0
            bono_tot = 0
            pp = 0
        elif isinstance(c, dict):
            val = c.get("valor", 50)
            bono_norm = c.get("bono_normal", c.get("bono", 0))
            mod = c.get("mod_raza", 0)
            bono_tot = c.get("bono_total", bono_norm + mod)
            pp = c.get("pp_nivel", c.get("pp", 0))
        else:
            val, bono_norm, mod, bono_tot, pp = 50, 0, 0, 0, 0

        # En MERP, solo Inteligencia (Esencia) o Intuición (Canalización) otorgan PP
        if c_nombre not in ("inteligencia", "intuicion"):
            pp = 0

        pp_comentario = f', {pp} PP/nivel' if pp > 0 else ''
        lineas.append(
            f'        "{c_nombre}": {{"valor": {val}, "bono_normal": {bono_norm}, "mod_raza": {mod}, "bono_total": {bono_tot}}},  # Normal: {bono_norm:+d}, Raza: {mod:+d} -> Total: {bono_tot:+d}{pp_comentario}'
        )

    # Apariencia (APA)
    ap = caracs.get("apariencia", {})
    if isinstance(ap, (int, float)):
        ap_val = int(ap)
        ap_bono_pre = 0
        ap_tot = ap_val
    elif isinstance(ap, dict):
        ap_val = ap.get("valor", 77)
        ap_bono_pre = ap.get("bono_presencia", 0)
        ap_tot = ap.get("total", ap_val + ap_bono_pre)
    else:
        ap_val, ap_bono_pre, ap_tot = 77, 0, 77

    lineas.append(
        f'        "apariencia": {{"valor": {ap_val}, "bono_presencia": {ap_bono_pre}, "total": {ap_tot}}},  # Tirada: {ap_val} + Bono PRE: {ap_bono_pre:+d} -> APA: {ap_tot}'
    )

    combate = pj.get("combate", {})
    lineas.extend([
        '    },',
        '',
        '    # ==========================================================',
        '    # COMBATE Y RESISTENCIAS',
        '    # ==========================================================',
        '    "combate": {',
        f'        "dominio": "{combate.get("dominio", pj.get("dominio_magia", "Canalización"))}",',
        f'        "armadura": "{combate.get("armadura", pj.get("equipo_protector", {}).get("armadura", "Sin armadura"))}",',
        f'        "bonificacion_defensiva_bd": {combate.get("bonificacion_defensiva_bd", 0)},',
        f'        "puntos_vida": {combate.get("puntos_vida", 20)},',
        f'        "tiradas_pv": {repr(combate.get("tiradas_pv", []))},',
        f'        "puntos_poder": {combate.get("puntos_poder", 0)},',
        f'        "peso_equipo": {combate.get("peso_equipo", 0)},',
        f'        "penalizacion_peso": {combate.get("penalizacion_peso", 0)},',
        f'        "penalizacion_carga": {combate.get("penalizacion_carga", 0)},',
        '        "equipo_protector": {',
    ])

    eq_prot = combate.get("equipo_protector", pj.get("equipo_protector", {}))
    for ep_k, ep_v in eq_prot.items():
        if isinstance(ep_v, str) and ep_v.strip().lower() in ("true", "false"):
            val_repr = "True" if ep_v.strip().lower() == "true" else "False"
        else:
            val_repr = repr(ep_v)
        lineas.append(f'            "{ep_k}": {val_repr},')

    lineas.extend([
        '        },',
        '    },',
        '',
        '    # ==========================================================',
        '    # GRADOS DE HABILIDAD',
        '    # ==========================================================',
        '    "grados_habilidad": {',
    ])

    grados_hab = pj.get("grados_habilidad")
    if not grados_hab or not isinstance(grados_hab, dict):
        grados_hab = {}
        for fuente in [pj.get("grados_adolescencia", {}), pj.get("grados_desarrollo", {}), pj.get("historial_grados_primaria", {})]:
            if isinstance(fuente, dict):
                for hk, hv in fuente.items():
                    try:
                        grados_hab[hk] = grados_hab.get(hk, 0) + int(hv)
                    except (ValueError, TypeError):
                        pass

    if isinstance(grados_hab, dict):
        for hk, hv in grados_hab.items():
            try:
                hv_int = int(hv)
                if hv_int > 0:
                    lineas.append(f'        "{hk}": {hv_int},')
            except (ValueError, TypeError):
                pass

    lineas.extend([
        '    },',
        '',
        '    # ==========================================================',
        '    # BONIFICACIONES DE OBJETOS',
        '    # ==========================================================',
        '    "bonos_objeto": {',
    ])

    bonos_obj = pj.get("bonos_objeto", {})
    if isinstance(bonos_obj, dict):
        for bk, bv in bonos_obj.items():
            try:
                bv_int = int(bv)
                if bv_int != 0:
                    lineas.append(f'        "{bk}": {bv_int},')
            except (ValueError, TypeError):
                pass

    lineas.extend([
        '    },',
        '',
        '    # ==========================================================',
        '    # HABILIDADES SECUNDARIAS',
        '    # ==========================================================',
        '    "habilidades_secundarias": [',
    ])

    secundarias = pj.get("habilidades_secundarias", [])
    for sec in secundarias:
        if isinstance(sec, dict) and sec.get("nombre") and sec.get("nombre").strip():
            total_g = sec.get("grados", 0) if ("grados" in sec and sec.get("grados") is not None) else (sec.get("grados_historial", 0) + sec.get("grados_desarrollo", 0))
            agr_man = bool(sec.get("agregada_manualmente", True))
            lineas.append(f'        {{"id": "{sec.get("id", "")}", "nombre": "{sec.get("nombre")}", "carac": "{sec.get("carac", "")}", "abr": "{sec.get("abr", "")}", "sufijo": "{sec.get("sufijo", "ME")}", "grados": {total_g}, "grados_historial": {sec.get("grados_historial", 0)}, "grados_desarrollo": {sec.get("grados_desarrollo", 0)}, "bono_esp": {sec.get("bono_esp", 0)}, "obj": {sec.get("bono_obj", sec.get("obj", 0))}, "origen_racial": {bool(sec.get("origen_racial", False))}, "agregada_manualmente": {agr_man}}},')

    lineas.extend([
        '    ],',
        '',
        '    # ==========================================================',
        '    # LISTAS DE SORTILEGIOS',
        '    # ==========================================================',
        '    "listas_sortilegios": [',
    ])

    for lista in pj.get("listas_sortilegios", []):
        nombre_l = lista if isinstance(lista, str) else lista.get("nombre", "")
        if nombre_l:
            lineas.append(f'        "{nombre_l}",')

    lineas.extend([
        '    ],',
        '',
        '    # ==========================================================',
        '    # EQUIPO Y OBJETOS',
        '    # ==========================================================',
        '    "equipo": [',
    ])

    for item in pj.get("equipo", []):
        lineas.append(f'        {json.dumps(item, ensure_ascii=False)},')

    lineas.append('    ],')

    for clave_opt in ("grados_adolescencia", "grados_desarrollo", "transferencias_desarrollo", "elecciones_historial", "intentos_sortilegios", "armas_inicio", "equipo_comprado", "monedas"):
        if clave_opt in pj and pj[clave_opt]:
            lineas.append(f'    "{clave_opt}": {repr(pj[clave_opt])},')

    ap1_ops = pj.get("apendice1_opciones", {})
    historia_pj = pj.get("historia_personaje", "")
    historia_estilo = pj.get("historia_estilo", "cronica")
    historia_tono = pj.get("historia_tono", "equilibrado")
    historia_origen = pj.get("historia_origen", "")
    historia_estirpe = pj.get("historia_estirpe", "")
    lineas.extend([
        '    "apendice1_opciones": {',
        f'        "beornida_cambiante": {bool(ap1_ops.get("beornida_cambiante", pj.get("beornida_cambiante", False)))},',
        f'        "omitir_restricciones_dj": {bool(ap1_ops.get("omitir_restricciones_dj", pj.get("omitir_restricciones_dj", False)))},',
        f'        "clima_umli": {json.dumps(ap1_ops.get("clima_umli", pj.get("clima_umli", "templado")), ensure_ascii=False)},',
        f'        "luz_entorno": {json.dumps(ap1_ops.get("luz_entorno", pj.get("luz_entorno", "oscuridad")), ensure_ascii=False)},',
        '    },',
        f'    "historia_estilo": {json.dumps(historia_estilo, ensure_ascii=False)},',
        f'    "historia_tono": {json.dumps(historia_tono, ensure_ascii=False)},',
        f'    "historia_origen": {json.dumps(historia_origen, ensure_ascii=False)},',
        f'    "historia_estirpe": {json.dumps(historia_estirpe, ensure_ascii=False)},',
        f'    "historia_personaje": {json.dumps(historia_pj, ensure_ascii=False)},',
        '}',
        '',
        '# Para imprimir un resumen rápido al ejecutar directamente el archivo:',
        'if __name__ == "__main__":',
        f'    print(f"--- Ficha de {{{nombre_var}[\'datos_generales\'][\'nombre\']}} ---")',
        f'    print(f"Raza: {{{nombre_var}[\'datos_generales\'][\'raza\']}} | Profesión: {{{nombre_var}[\'datos_generales\'][\'profesion\']}} | Nivel: {{{nombre_var}[\'datos_generales\'][\'nivel\']}}")',
        f'    print(f"Puntos de Vida (PV): {{{nombre_var}[\'combate\'][\'puntos_vida\']}} | BD: {{{nombre_var}[\'combate\'][\'bonificacion_defensiva_bd\']}} | PP: {{{nombre_var}[\'combate\'][\'puntos_poder\']}}")',
        f'    print("Características:")',
        f'    abrs = {{"fuerza": "FUE", "agilidad": "AGI", "constitucion": "CON", "inteligencia": "INT", "intuicion": "I", "presencia": "PRE", "apariencia": "APA"}}',
        f'    for k, v in {nombre_var}["caracteristicas"].items():',
        f'        abr = abrs.get(k, k.upper()[:3])',
        f'        if k == "apariencia":',
        f'            print(f"  {{abr}}: {{v.get(\'total\', 77)}}")',
        f'        else:',
        f'            print(f"  {{abr}}: {{v.get(\'valor\', 50)}} (Bono: {{v.get(\'bono_total\', v.get(\'bono\', 0)):+d}})")',
        '',
    ])

    return '\n'.join(lineas)
