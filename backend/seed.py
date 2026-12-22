from app.database import SessionLocal, Base, engine
from app.models import Planet

BODIES = [
    {
        "id": "sun", "name": "Солнце", "type": "star",
        "color": "#ffcc33", "texture": "/textures/2k_sun.jpg",
        "radius": 2.0, "orbit_radius": 0.0, "speed": 0.0,
        "rotation_speed": 0.05, "axial_tilt": 0.12,
        "period_days": None, "mean_longitude_j2000": 0.0,
        "description": "Звезда в центре Солнечной системы. На Солнце приходится около 99,86% всей массы системы.",
        "has_rings": False,
        "diameter": "1 392 700 км", "distance_from_sun": "0 км (центр системы)",
        "orbital_period": "~230 млн лет (вокруг центра Галактики)",
        "day_length": "~25 земных суток (на экваторе)",
        "temperature": "5 500 °C на поверхности, 15 млн °C в ядре",
        "moons": "8 планет и сотни малых тел",
        "gravity": "274 м/с² (в 28 раз больше земной)",
        "facts": [
            "Свет от Солнца до Земли идёт примерно 8 минут 20 секунд.",
            "Каждую секунду Солнце превращает около 600 млн тонн водорода в гелий.",
            "Возраст Солнца — около 4,6 млрд лет.",
            "Солнечная корона видна невооружённым глазом только во время полных затмений.",
        ],
    },
    {
        "id": "mercury", "name": "Меркурий", "type": "planet",
        "color": "#a3a3a3", "texture": "/textures/2k_mercury.jpg",
        "radius": 0.15, "orbit_radius": 5.0, "speed": 2.0,
        "rotation_speed": 0.05, "axial_tilt": 0.03,
        "period_days": 87.9691, "mean_longitude_j2000": 252.25084,
        "description": "Ближайшая к Солнцу планета. Год длится 88 земных суток.",
        "has_rings": False,
        "diameter": "4 879 км", "distance_from_sun": "57,9 млн км",
        "orbital_period": "88 земных суток", "day_length": "58,6 земных суток",
        "temperature": "от −173 °C до +427 °C", "moons": "0", "gravity": "3,7 м/с²",
        "facts": [
            "Самая маленькая планета Солнечной системы.",
            "Год на Меркурии короче его собственных суток.",
            "Поверхность покрыта кратерами, как у Луны.",
        ],
    },
    {
        "id": "venus", "name": "Венера", "type": "planet",
        "color": "#e8c07d", "texture": "/textures/2k_venus_atmosphere.jpg",
        "radius": 0.22, "orbit_radius": 7.0, "speed": 1.5,
        "rotation_speed": -0.02, "axial_tilt": 3.09,
        "period_days": 224.7008, "mean_longitude_j2000": 181.97973,
        "description": "Вращается в обратную сторону. Самая горячая планета.",
        "has_rings": False,
        "diameter": "12 104 км", "distance_from_sun": "108,2 млн км",
        "orbital_period": "224,7 земных суток", "day_length": "243 земных суток (обратное вращение)",
        "temperature": "+464 °C (средняя)", "moons": "0", "gravity": "8,87 м/с²",
        "facts": [
            "Плотная CO₂-атмосфера создаёт сильнейший парниковый эффект.",
            "Вращается в сторону, противоположную большинству планет.",
            "Давление на поверхности в 92 раза выше земного.",
        ],
    },
    {
        "id": "earth", "name": "Земля", "type": "planet",
        "color": "#2e6fdb", "texture": "/textures/2k_earth_daymap.jpg",
        "radius": 0.24, "orbit_radius": 9.5, "speed": 1.2,
        "rotation_speed": 0.3, "axial_tilt": 0.41,
        "period_days": 365.25636, "mean_longitude_j2000": 100.46435,
        "description": "Единственная известная планета с жизнью.",
        "has_rings": False,
        "diameter": "12 742 км", "distance_from_sun": "149,6 млн км (1 а.е.)",
        "orbital_period": "365,25 суток", "day_length": "24 часа",
        "temperature": "от −89 °C до +58 °C (средняя +15 °C)", "moons": "1 (Луна)", "gravity": "9,81 м/с²",
        "facts": [
            "Около 71% поверхности покрыто водой.",
            "Магнитное поле защищает атмосферу от солнечного ветра.",
            "Земля — самая плотная планета Солнечной системы.",
        ],
    },
    {
        "id": "mars", "name": "Марс", "type": "planet",
        "color": "#c1440e", "texture": "/textures/2k_mars.jpg",
        "radius": 0.18, "orbit_radius": 12.0, "speed": 0.9,
        "rotation_speed": 0.28, "axial_tilt": 0.44,
        "period_days": 686.9796, "mean_longitude_j2000": 355.45332,
        "description": "Красная планета. Здесь находится Олимп — высочайшая гора.",
        "has_rings": False,
        "diameter": "6 779 км", "distance_from_sun": "227,9 млн км",
        "orbital_period": "687 земных суток", "day_length": "24 ч 37 мин",
        "temperature": "от −143 °C до +35 °C (средняя −63 °C)", "moons": "2 (Фобос и Деймос)", "gravity": "3,71 м/с²",
        "facts": [
            "Олимп — самая высокая гора в Солнечной системе (~22 км).",
            "Долина Маринер длиной более 4000 км — крупнейший каньон.",
            "Пылевые бури могут охватывать всю планету.",
        ],
    },
    {
        "id": "jupiter", "name": "Юпитер", "type": "planet",
        "color": "#d4a373", "texture": "/textures/2k_jupiter.jpg",
        "radius": 0.65, "orbit_radius": 16.0, "speed": 0.5,
        "rotation_speed": 0.7, "axial_tilt": 0.05,
        "period_days": 4332.589, "mean_longitude_j2000": 34.40438,
        "description": "Крупнейшая планета. Большое красное пятно — вечный шторм.",
        "has_rings": False,
        "diameter": "139 820 км", "distance_from_sun": "778,5 млн км",
        "orbital_period": "11,86 земных лет", "day_length": "9 ч 56 мин",
        "temperature": "−110 °C (на видимой поверхности)", "moons": "95+ (Ио, Европа, Ганимед, Каллисто...)",
        "gravity": "24,79 м/с²",
        "facts": [
            "Масса Юпитера в 318 раз больше земной.",
            "Большое красное пятно — антициклон размером больше Земли.",
            "Ганимед — крупнейший спутник в Солнечной системе.",
        ],
    },
    {
        "id": "saturn", "name": "Сатурн", "type": "planet",
        "color": "#e8d5a3", "texture": "/textures/2k_saturn.jpg",
        "radius": 0.55, "orbit_radius": 20.0, "speed": 0.35,
        "rotation_speed": 0.65, "axial_tilt": 0.47,
        "period_days": 10759.22, "mean_longitude_j2000": 49.94432,
        "description": "Известен своей системой колец из льда и пыли.",
        "has_rings": True,
        "diameter": "116 460 км", "distance_from_sun": "1,43 млрд км",
        "orbital_period": "29,46 земных лет", "day_length": "10 ч 34 мин",
        "temperature": "−140 °C (на видимой поверхности)", "moons": "146+ (Титан — крупнейший)",
        "gravity": "10,44 м/с²",
        "facts": [
            "Средняя плотность Сатурна меньше плотности воды.",
            "Кольца состоят из льда и камней от песчинок до крупных глыб.",
            "У северного полюса наблюдается шестиугольный вихрь.",
        ],
    },
    {
        "id": "uranus", "name": "Уран", "type": "planet",
        "color": "#a8d8e8", "texture": "/textures/2k_uranus.jpg",
        "radius": 0.35, "orbit_radius": 24.0, "speed": 0.25,
        "rotation_speed": -0.4, "axial_tilt": 1.71,
        "period_days": 30688.5, "mean_longitude_j2000": 313.23218,
        "description": "Ледяной гигант, вращается «на боку».",
        "has_rings": False,
        "diameter": "50 724 км", "distance_from_sun": "2,87 млрд км",
        "orbital_period": "84 земных года", "day_length": "17 ч 14 мин",
        "temperature": "−195 °C (средняя)", "moons": "28+ (Титания, Оберон...)",
        "gravity": "8,87 м/с²",
        "facts": [
            "Ось вращения наклонена почти на 98° — планета «лежит на боку».",
            "Метан в атмосфере придаёт Урану голубоватый оттенок.",
            "Здесь зафиксирована самая холодная атмосфера в системе (−224 °C).",
        ],
    },
    {
        "id": "neptune", "name": "Нептун", "type": "planet",
        "color": "#3e5fd9", "texture": "/textures/2k_neptune.jpg",
        "radius": 0.34, "orbit_radius": 28.0, "speed": 0.2,
        "rotation_speed": 0.4, "axial_tilt": 0.49,
        "period_days": 60182.0, "mean_longitude_j2000": 304.88003,
        "description": "Самая дальняя планета. Ветры до 2000 км/ч.",
        "has_rings": False,
        "diameter": "49 244 км", "distance_from_sun": "4,50 млрд км",
        "orbital_period": "164,8 земных лет", "day_length": "16 ч 6 мин",
        "temperature": "−201 °C (средняя)", "moons": "16+ (Тритон — крупнейший)",
        "gravity": "11,15 м/с²",
        "facts": [
            "Самая дальняя планета Солнечной системы.",
            "Ветры достигают 2000 км/ч — самые быстрые в системе.",
            "Был открыт расчётным путём ещё до наблюдения в телескоп.",
        ],
    },
]


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        for item in BODIES:
            existing = db.query(Planet).filter(Planet.id == item["id"]).first()
            if existing:
                for k, v in item.items():
                    setattr(existing, k, v)
            else:
                db.add(Planet(**item))
        db.commit()
        print(f"Seeded {len(BODIES)} celestial bodies.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()