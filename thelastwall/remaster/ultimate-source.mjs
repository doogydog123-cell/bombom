// Read-only extraction from production index.html blob 3351436ad72e7fd9f9a6056445c50dc8c1c141b2, SOURCE7/39/40.
// Only the pre-unlock chapter 1 ultimate is implemented here. Advanced weapon rows
// are reference data, not claims of runtime support or account integration.
export const ULTIMATE_SOURCE={
  "commit": "12f8acb3e474958293436ebe5c57ee0385a6a0ab",
  "blob": "3351436ad72e7fd9f9a6056445c50dc8c1c141b2",
  "unit": 5,
  "chargePerHit": 2,
  "maxEnergy": 100,
  "early": {
    "weaponId": 101,
    "range": 44,
    "coefficient": 4,
    "cooldown": 0
  },
  "weapons": [
    {
      "id": 101,
      "name": "쌍권총",
      "range": 16,
      "ultimate": {
        "id": 1801101,
        "cd": 20,
        "stars": {
          "1": 1801001
        }
      },
      "attack": {
        "id": 1801201,
        "param": [
          1,
          0,
          0,
          -2,
          7.5,
          16,
          16,
          1,
          0,
          60,
          40,
          1,
          0
        ],
        "angle": 0,
        "duration": 2,
        "delay": 0,
        "shots": 26,
        "interval": 0.1,
        "shapeType": 2,
        "shape": [
          2,
          1.5
        ],
        "life": 1.6,
        "pass": 0,
        "max": 1,
        "times": 1,
        "through": 1,
        "raw": 500,
        "end": [],
        "hit": [
          1801221
        ],
        "buff": [],
        "damageRows": [
          [
            0,
            [
              0,
              500,
              0
            ]
          ]
        ]
      }
    },
    {
      "id": 201,
      "name": "헬스크림",
      "range": 8,
      "ultimate": {
        "id": 1802101,
        "cd": 15,
        "stars": {
          "0": 0,
          "1": 1802201,
          "2": 1802202,
          "3": 1802203,
          "4": 1802204,
          "5": 1802205
        }
      },
      "attack": {
        "id": 1802101,
        "param": [
          1,
          0,
          0,
          0,
          1,
          0,
          0.1,
          1
        ],
        "angle": 0,
        "duration": 1,
        "delay": 0,
        "shots": 8,
        "interval": 0.08,
        "shapeType": 2,
        "shape": [
          24,
          2.4
        ],
        "life": 0.45,
        "pass": 1,
        "max": 999,
        "times": 1,
        "through": 1,
        "raw": 1000,
        "end": [],
        "hit": [],
        "buff": [],
        "damageRows": [
          [
            0,
            [
              0,
              1000,
              0
            ]
          ]
        ]
      }
    },
    {
      "id": 301,
      "name": "플레임 퓨리",
      "range": 24,
      "ultimate": {
        "id": 1803101,
        "cd": 15,
        "stars": {
          "0": 0,
          "1": 1803201,
          "2": 1803202,
          "3": 1803203,
          "4": 1803204,
          "5": 1803205
        }
      },
      "attack": {
        "id": 1803101,
        "param": [
          1,
          0,
          0,
          0,
          1,
          0,
          80,
          100
        ],
        "angle": 0,
        "duration": 1,
        "delay": 0,
        "shots": 1,
        "interval": 0,
        "shapeType": 2,
        "shape": [
          4,
          6
        ],
        "life": 2,
        "pass": 1,
        "max": 20,
        "times": 99,
        "through": 1,
        "raw": 4000,
        "end": [],
        "hit": [],
        "buff": [],
        "damageRows": [
          [
            0,
            [
              0,
              4000,
              0
            ]
          ]
        ]
      }
    },
    {
      "id": 401,
      "name": "스카이 리퍼",
      "range": 24,
      "ultimate": {
        "id": 1804101,
        "cd": 15,
        "stars": {
          "0": 0,
          "1": 1804201,
          "2": 1804202,
          "3": 1804203,
          "4": 1804204,
          "5": 1804205
        }
      },
      "attack": {
        "id": 1804101,
        "param": [
          1,
          0,
          0,
          0,
          1,
          0,
          60,
          120
        ],
        "angle": 0,
        "duration": 1,
        "delay": 0,
        "shots": 1,
        "interval": 0,
        "shapeType": 2,
        "shape": [
          6,
          18
        ],
        "life": 3,
        "pass": 0,
        "max": 30,
        "times": 1,
        "through": 1,
        "raw": 3780,
        "end": [],
        "hit": [],
        "buff": [],
        "damageRows": [
          [
            0,
            [
              0,
              3780,
              0
            ]
          ]
        ]
      }
    },
    {
      "id": 501,
      "name": "아크틱 스태프",
      "range": 8,
      "ultimate": {
        "id": 1805101,
        "cd": 15,
        "stars": {
          "0": 0,
          "1": 1805201,
          "2": 1805202,
          "3": 1805203,
          "4": 1805204,
          "5": 1805205
        }
      },
      "attack": {
        "id": 1805101,
        "param": [
          2,
          0,
          120,
          0,
          1,
          0,
          99,
          8,
          0
        ],
        "angle": 0,
        "duration": 2,
        "delay": 0.2,
        "shots": 1,
        "interval": 0,
        "shapeType": 2,
        "shape": [
          1,
          1
        ],
        "life": 0.2,
        "pass": 0,
        "max": 1,
        "times": 1,
        "through": 1,
        "raw": 0,
        "end": [
          [
            -1,
            1805106
          ]
        ],
        "hit": [],
        "buff": [],
        "damageRows": []
      }
    },
    {
      "id": 601,
      "name": "로켓포",
      "range": 24,
      "ultimate": {
        "id": 1806101,
        "cd": 20,
        "stars": {
          "0": 0,
          "1": 1806201,
          "2": 1806202,
          "3": 1806203,
          "4": 1806204,
          "5": 1806205
        }
      },
      "attack": {
        "id": 1806101,
        "param": [
          1,
          0,
          0,
          1,
          2,
          0,
          30,
          50,
          0,
          45
        ],
        "angle": 0,
        "duration": 1,
        "delay": 0,
        "shots": 1,
        "interval": 0,
        "shapeType": 2,
        "shape": [
          1,
          1
        ],
        "life": 2,
        "pass": 1,
        "max": 1,
        "times": 1,
        "through": 1,
        "raw": 0,
        "end": [
          [
            -1,
            1806111
          ]
        ],
        "hit": [],
        "buff": [],
        "damageRows": []
      }
    },
    {
      "id": 701,
      "name": "스캐터건",
      "range": 24,
      "ultimate": {
        "id": 1807101,
        "cd": 15,
        "stars": {
          "0": 0,
          "1": 1807201,
          "2": 1807202,
          "3": 1807203,
          "4": 1807204,
          "5": 1807205
        }
      },
      "attack": {
        "id": 1807101,
        "param": [
          6,
          0.5,
          24,
          0,
          1,
          0,
          80,
          24,
          0,
          -0.1,
          0.1,
          -0.5,
          2,
          -0.1,
          0.1
        ],
        "angle": 0,
        "duration": 2,
        "delay": 0,
        "shots": 10,
        "interval": 0.22,
        "shapeType": 2,
        "shape": [
          1,
          1
        ],
        "life": 2,
        "pass": 0,
        "max": 1,
        "times": 1,
        "through": 1,
        "raw": 2000,
        "end": [],
        "hit": [],
        "buff": [],
        "damageRows": [
          [
            0,
            [
              0,
              2000,
              0
            ]
          ]
        ]
      }
    },
    {
      "id": 801,
      "name": "보이드 앱소버",
      "range": 24,
      "ultimate": {
        "id": 1808101,
        "cd": 18,
        "stars": {
          "0": 0,
          "1": 1808201,
          "2": 1808202,
          "3": 1808203,
          "4": 1808204,
          "5": 1808205
        }
      },
      "attack": {
        "id": 1808101,
        "param": [
          1,
          0,
          0,
          2,
          1,
          0,
          75,
          50
        ],
        "angle": 0,
        "duration": 1,
        "delay": 0,
        "shots": 1,
        "interval": 0,
        "shapeType": 2,
        "shape": [
          1,
          1
        ],
        "life": 2,
        "pass": 1,
        "max": 1,
        "times": 1,
        "through": 1,
        "raw": 0,
        "end": [
          [
            -1,
            1808111
          ]
        ],
        "hit": [],
        "buff": [],
        "damageRows": []
      }
    },
    {
      "id": 901,
      "name": "에너지 버스터",
      "range": 24,
      "ultimate": {
        "id": 1809101,
        "cd": 15,
        "stars": {
          "0": 0,
          "1": 1809201,
          "2": 1809202,
          "3": 1809203,
          "4": 1809204,
          "5": 1809205
        }
      },
      "attack": {
        "id": 1809101,
        "param": [
          1
        ],
        "angle": 0,
        "duration": 1.5,
        "delay": 0.7,
        "shots": 1,
        "interval": 0,
        "shapeType": 2,
        "shape": [
          60,
          18
        ],
        "life": 1,
        "pass": 1,
        "max": 50,
        "times": 1,
        "through": 1,
        "raw": 2000,
        "end": [],
        "hit": [],
        "buff": [],
        "damageRows": [
          [
            0,
            [
              0,
              2000,
              0
            ]
          ]
        ]
      }
    },
    {
      "id": 1001,
      "name": "헤비 개틀링",
      "range": 24,
      "ultimate": {
        "id": 1810201,
        "cd": 20,
        "stars": {
          "0": 0,
          "1": 1810201,
          "2": 1810202,
          "3": 1810203,
          "4": 1810204,
          "5": 1810205
        }
      },
      "attack": {
        "id": 1810201,
        "param": [
          1,
          0,
          0,
          0,
          1,
          0,
          64,
          24,
          0,
          -0.8,
          0.8,
          0,
          2,
          0,
          0
        ],
        "angle": 0,
        "duration": 5,
        "delay": 0,
        "shots": 999,
        "interval": 0.05,
        "shapeType": 2,
        "shape": [
          1.2,
          1.2
        ],
        "life": 2.5,
        "pass": 1,
        "max": 1,
        "times": 1,
        "through": 1,
        "raw": 500,
        "end": [],
        "hit": [],
        "buff": [],
        "damageRows": [
          [
            0,
            [
              0,
              500,
              0
            ]
          ]
        ]
      }
    },
    {
      "id": 1101,
      "name": "포세이돈 삼지창",
      "range": 24,
      "ultimate": {
        "id": 1811101,
        "cd": 18,
        "stars": {
          "0": 0,
          "1": 1811201,
          "2": 1811202,
          "3": 1811203,
          "4": 1811204,
          "5": 1811205
        }
      },
      "attack": {
        "id": 1811101,
        "param": [
          1,
          0,
          0,
          0,
          1,
          0,
          15,
          35
        ],
        "angle": 0,
        "duration": 1,
        "delay": 0,
        "shots": 1,
        "interval": 0,
        "shapeType": 2,
        "shape": [
          6,
          12
        ],
        "life": 2,
        "pass": 0,
        "max": 99,
        "times": 1,
        "through": 1,
        "raw": 2250,
        "end": [],
        "hit": [],
        "buff": [],
        "damageRows": [
          [
            0,
            [
              0,
              2250,
              0
            ]
          ]
        ]
      }
    },
    {
      "id": 1201,
      "name": "샌드스톰펙터",
      "range": 24,
      "ultimate": {
        "id": 1812101,
        "cd": 18,
        "stars": {
          "0": 0,
          "1": 1812201,
          "2": 1812202,
          "3": 1812203,
          "4": 1812204,
          "5": 1812205
        }
      },
      "attack": {
        "id": 1812101,
        "param": [
          12,
          0,
          1,
          1,
          4,
          1,
          0,
          0,
          0.12,
          1
        ],
        "angle": 0,
        "duration": 0.5,
        "delay": 0.1,
        "shots": 1,
        "interval": 0,
        "shapeType": 4,
        "shape": [
          0.75
        ],
        "life": 1,
        "pass": 0,
        "max": 99,
        "times": 1,
        "through": 1,
        "raw": 10000,
        "end": [],
        "hit": [],
        "buff": [],
        "damageRows": [
          [
            0,
            [
              0,
              10000,
              0
            ]
          ]
        ]
      }
    }
  ]
};
export const earlyUltimate=ULTIMATE_SOURCE.early;
export function chargeOnHit(energy){return Math.min(100,energy+ULTIMATE_SOURCE.chargePerHit)}
export function ultimateReady(sim){return sim.result==='playing'&&!sim.upgradePending&&!sim.intermission&&!(sim.chapter&&sim.chapterPrep)&&sim.ultimateEnergy>=100&&sim.enemies.some(e=>e.hp>0)}
