/** Frozen scoring edition before retirement after ten captured stamp thieves. */
export const preHeistRetirementEdition={
  "identity": "df695b7a",
  "manifest": {
    "version": "enterprise-v2",
    "tables": {
      "salary": {
        "Common": "100",
        "Uncommon": "250",
        "Rare": "1000",
        "Legendary": "10000",
        "Mythic": "100000"
      },
      "rarity": {
        "Common": "1",
        "Uncommon": "2",
        "Rare": "5",
        "Legendary": "10",
        "Mythic": "25"
      },
      "entrance": {
        "Common": "0",
        "Uncommon": "0",
        "Rare": "0",
        "Legendary": "250000",
        "Mythic": "2500000"
      }
    },
    "boosts": [
      {
        "every": "5000",
        "factor": 10,
        "cycles": 1
      },
      {
        "every": "1000",
        "factor": 5,
        "cycles": 4
      },
      {
        "every": "500",
        "factor": 3,
        "cycles": 10
      },
      {
        "every": "250",
        "factor": 2,
        "cycles": 20
      }
    ],
    "policy": {
      "recentReceipts": 100,
      "companionIdentities": 3200,
      "reorganizationEvery": "100",
      "initialWarrants": "1",
      "graceMs": 3000,
      "chaseMs": 15000,
      "fullRecoveryThroughMs": 4000,
      "minimumRecoveryFromMs": 14000,
      "heistLimit": 3,
      "flightPersonalities": 13,
      "partitionStyles": 12,
      "departments": 8,
      "loyaltyEvery": "10"
    },
    "racing": {
      "version": "chair-grand-prix-v1",
      "firstAppointments": 24,
      "appointmentIntervals": [
        36,
        42,
        48,
        54,
        60
      ],
      "recentAppointments": 12,
      "entrants": 3,
      "assemblyMs": 3000,
      "startMs": 5000,
      "routeLockMs": 8000,
      "handoffLockMs": 12000,
      "podiumMs": 3000,
      "maxMs": 30000
    },
    "equipment": {
      "golfBallLoss": "500",
      "collection": "Manual Roomba ball capture incurs a 500-point equipment-loss fine, collected from available scored-run earnings without a negative balance. Unpaid amounts carry forward; closed receipts and previously waived captures remain unchanged. Golf scores never deduct points."
    },
    "financial": {
      "firingPenalty": {
        "op": "floorDivide",
        "args": [
          {
            "variable": "availablePoints"
          },
          {
            "constant": "2"
          }
        ]
      },
      "budget": {
        "op": "floorDivide",
        "args": [
          {
            "op": "multiply",
            "args": [
              {
                "variable": "openingScore"
              },
              {
                "constant": "800"
              }
            ]
          },
          {
            "constant": "10000"
          }
        ]
      },
      "stolen": {
        "op": "floorDivide",
        "args": [
          {
            "op": "multiply",
            "args": [
              {
                "variable": "budget"
              },
              {
                "op": "min",
                "args": [
                  {
                    "constant": "12000"
                  },
                  {
                    "op": "max",
                    "args": [
                      {
                        "constant": "0"
                      },
                      {
                        "op": "subtract",
                        "args": [
                          {
                            "variable": "elapsedMs"
                          },
                          {
                            "constant": "3000"
                          }
                        ]
                      }
                    ]
                  }
                ]
              }
            ]
          },
          {
            "constant": "12000"
          }
        ]
      },
      "recoveryBasisPoints": {
        "op": "min",
        "args": [
          {
            "constant": "10000"
          },
          {
            "op": "max",
            "args": [
              {
                "constant": "1000"
              },
              {
                "op": "subtract",
                "args": [
                  {
                    "constant": "10000"
                  },
                  {
                    "op": "floorDivide",
                    "args": [
                      {
                        "op": "multiply",
                        "args": [
                          {
                            "constant": "9"
                          },
                          {
                            "op": "max",
                            "args": [
                              {
                                "constant": "0"
                              },
                              {
                                "op": "subtract",
                                "args": [
                                  {
                                    "variable": "elapsedMs"
                                  },
                                  {
                                    "constant": "4000"
                                  }
                                ]
                              }
                            ]
                          }
                        ]
                      },
                      {
                        "constant": "10"
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      },
      "recovery": {
        "op": "min",
        "args": [
          {
            "variable": "stolen"
          },
          {
            "op": "ceilDivide",
            "args": [
              {
                "op": "multiply",
                "args": [
                  {
                    "variable": "stolen"
                  },
                  {
                    "variable": "recoveryBasisPoints"
                  }
                ]
              },
              {
                "constant": "10000"
              }
            ]
          }
        ]
      }
    },
    "rules": [
      {
        "id": "runtime",
        "title": "Runtime readiness confirmed",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "2"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "ownership",
        "title": "Execution ownership confirmed",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "2"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "mandate",
        "title": "Mandate accepted",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "5"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "bounds",
        "title": "Bounds validated",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "2"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "boundDigit",
        "title": "Canonical bound digit validated",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "1"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "cacheLookup",
        "title": "Cache lookup",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "2"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "cacheDisposition",
        "title": "Cache hit, miss or bypass established",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "3"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "priorExam",
        "title": "Prior-work authority examination",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "5"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "priorReuse",
        "title": "Prior-work reuse authorized",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "10"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "window",
        "title": "New extended window admitted",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "5"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "hrPlanning",
        "title": "Headcount Planning approval",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "5"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "hrRecruitment",
        "title": "Recruitment approval",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "5"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "hrIdentity",
        "title": "Identity approval",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "5"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "hrOffer",
        "title": "Offer approval",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "5"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "hrInduction",
        "title": "Induction approval",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "5"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "hrProbation",
        "title": "Probation approval",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "5"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "hrAudit",
        "title": "Independent personnel audit",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "5"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "ballot",
        "title": "Continuation ballot",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "1"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "continuation",
        "title": "Continuation certified",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "2"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "context",
        "title": "Fizz, Buzz or numeral context appointed",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "2"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "visitor",
        "title": "Shared visitor convened",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "2"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "classification",
        "title": "Classification vote",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "2"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "witness",
        "title": "Arithmetic witness",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "3"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "printer",
        "title": "Printer consultation, including correct refusal",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "2"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "premises",
        "title": "Request-owned premises allocation",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "2"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "vacancy",
        "title": "Initial vacancy inspection",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "2"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "hiddenGlyph",
        "title": "Hidden character identified",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "1"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "evictionDecision",
        "title": "Eviction decision, including not required",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "3"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "evictedGlyph",
        "title": "Hidden character removed",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "1"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "reinspection",
        "title": "Vacancy reinspection",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "3"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "lease",
        "title": "Single-use lease",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "3"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "premisesAudit",
        "title": "Independent premises audit",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "5"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "vacancyCertificate",
        "title": "Vacancy certificate filed",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "3"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "transaction",
        "title": "Transaction opened",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "3"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "requisition",
        "title": "Product requisition",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "4"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "allocation",
        "title": "Position-specific glyph allocated",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "1"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "delivery",
        "title": "Product delivered",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "3"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "acceptedGlyph",
        "title": "Glyph accepted",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "4"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "placedGlyph",
        "title": "Accepted glyph placed",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "1"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "assembly",
        "title": "Completed word assembly certified",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "8"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "numeral",
        "title": "Numeral conversion",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "3"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "digit",
        "title": "Decimal digit placed",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "1"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "fragment",
        "title": "Output fragment staged",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "2"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "notary",
        "title": "Independent arithmetic or lexical notarization",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "8"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "payload",
        "title": "Complete payload published",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "10"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "audit",
        "title": "Audit record appended",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "8"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "enqueue",
        "title": "Queue entry created",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "2"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "acknowledge",
        "title": "Consumer acknowledgement",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "3"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "commit",
        "title": "Transaction committed",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "5"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "release",
        "title": "Occupancy released",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "2"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "cleanup",
        "title": "Staging cleanup",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "2"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "successionPetition",
        "title": "Succession petition",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "1"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "successor",
        "title": "Successor certified",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "2"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "advance",
        "title": "Ordinal advanced",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "1"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "complete",
        "title": "Mandate completion recorded",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "10"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "rejection",
        "title": "Certified rejection",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "3"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "First certified rejection per logical operation; retries do not pay again."
      },
      {
        "id": "rollback",
        "title": "Certified rollback",
        "category": "Procedural work",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "4"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Once per rejected logical operation. Errors themselves earn nothing."
      },
      {
        "id": "line",
        "title": "New output line",
        "category": "Publication",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "5"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "character",
        "title": "Visible output character",
        "category": "Publication",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "1"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "separator",
        "title": "Line separator",
        "category": "Publication",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "1"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "fizz",
        "title": "Fizz classification",
        "category": "Publication",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "10"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Exclusive of Buzz and FizzBuzz."
      },
      {
        "id": "buzz",
        "title": "Buzz classification",
        "category": "Publication",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "15"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Exclusive of Fizz and FizzBuzz."
      },
      {
        "id": "fizzbuzz",
        "title": "FizzBuzz classification",
        "category": "Publication",
        "scope": "cycle",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "50"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Exclusive of Fizz and Buzz."
      },
      {
        "id": "digitSum",
        "title": "Decimal digit sum",
        "formula": {
          "op": "digitSum",
          "args": [
            {
              "variable": "ordinal"
            }
          ]
        },
        "category": "Numerical distinctions",
        "scope": "cycle",
        "eligibility": "Once per newly disclosed ordinal. Qualifying numerical distinctions stack."
      },
      {
        "id": "zeroes",
        "title": "Trailing decimal zeroes",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "25"
            },
            {
              "op": "trailingZeroes",
              "args": [
                {
                  "variable": "ordinal"
                }
              ]
            }
          ]
        },
        "category": "Numerical distinctions",
        "scope": "cycle",
        "eligibility": "Once per newly disclosed ordinal. Qualifying numerical distinctions stack."
      },
      {
        "id": "palindrome",
        "title": "Multi-digit palindrome",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "100"
            },
            {
              "op": "digits",
              "args": [
                {
                  "variable": "ordinal"
                }
              ]
            },
            {
              "op": "palindrome",
              "args": [
                {
                  "variable": "ordinal"
                }
              ]
            }
          ]
        },
        "category": "Numerical distinctions",
        "scope": "cycle",
        "eligibility": "Once per newly disclosed ordinal. Qualifying numerical distinctions stack."
      },
      {
        "id": "identical",
        "title": "Multi-digit identical digits",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "150"
            },
            {
              "op": "digits",
              "args": [
                {
                  "variable": "ordinal"
                }
              ]
            },
            {
              "op": "identicalDigits",
              "args": [
                {
                  "variable": "ordinal"
                }
              ]
            }
          ]
        },
        "category": "Numerical distinctions",
        "scope": "cycle",
        "eligibility": "Once per newly disclosed ordinal. Qualifying numerical distinctions stack."
      },
      {
        "id": "powerTen",
        "title": "Exact power of ten",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "100"
            },
            {
              "op": "powerOfTen",
              "args": [
                {
                  "variable": "ordinal"
                }
              ]
            }
          ]
        },
        "category": "Numerical distinctions",
        "scope": "cycle",
        "eligibility": "Once per newly disclosed ordinal. Qualifying numerical distinctions stack."
      },
      {
        "id": "appointment",
        "title": "Companion salary and supplements",
        "category": "Companions",
        "scope": "cycle",
        "formula": {
          "op": "add",
          "args": [
            {
              "op": "multiply",
              "args": [
                {
                  "lookup": "rarity",
                  "key": "rarity"
                },
                {
                  "op": "add",
                  "args": [
                    {
                      "lookup": "salary",
                      "key": "rarity"
                    },
                    {
                      "op": "multiply",
                      "args": [
                        {
                          "constant": "250"
                        },
                        {
                          "variable": "paired"
                        }
                      ]
                    },
                    {
                      "op": "multiply",
                      "args": [
                        {
                          "constant": "500"
                        },
                        {
                          "variable": "loyalty"
                        }
                      ]
                    }
                  ]
                }
              ]
            },
            {
              "op": "multiply",
              "args": [
                {
                  "constant": "1000"
                },
                {
                  "variable": "first"
                }
              ]
            }
          ]
        },
        "eligibility": "Every genuine appointment, including repeats. Pair supplement once per appointment; loyalty every tenth appointment of the identity; first identity once per run."
      },
      {
        "id": "entrance",
        "title": "Legendary or Mythic entrance grant",
        "category": "Companions",
        "scope": "flat",
        "formula": {
          "lookup": "entrance",
          "key": "rarity"
        },
        "eligibility": "Every genuine appointment, including repeats. Never multiplied."
      },
      {
        "id": "raceCharter",
        "title": "Grand Prix charter registered",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "100"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "raceEntrant",
        "title": "Actual racer registered",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "50"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Two or three actually appointed companions; no extra salary.",
        "cap": 3
      },
      {
        "id": "raceInspection",
        "title": "Caster inspection completed",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "25"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt.",
        "cap": 3
      },
      {
        "id": "raceStart",
        "title": "Race started",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "200"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "raceLeg",
        "title": "Racing leg completed",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "100"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Three actual legs per racer.",
        "cap": 9
      },
      {
        "id": "raceHandoff",
        "title": "Departmental handoff completed",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "150"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Two actual handoffs per racer.",
        "cap": 6
      },
      {
        "id": "raceSignature",
        "title": "Signature racing maneuver",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "200"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt.",
        "cap": 3
      },
      {
        "id": "raceRoute",
        "title": "Effective route instruction used",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "150"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "One non-default visitor instruction actually completed."
      },
      {
        "id": "raceExchange",
        "title": "Effective handoff instruction used",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "150"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "One non-default visitor exchange actually completed."
      },
      {
        "id": "raceFinish",
        "title": "Racer crossed the finish",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "300"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt.",
        "cap": 3
      },
      {
        "id": "racePodium",
        "title": "Podium certified",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "500"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "raceResults",
        "title": "Results filed",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "250"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "raceCompletion",
        "title": "Heat completed",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "1000"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "raceClean",
        "title": "Clean stewardship",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "250"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Both effective instructions improved the supported racer’s default execution."
      },
      {
        "id": "raceWinner",
        "title": "Supported racer won",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "500"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Support locks at the start; default support goes to the host."
      },
      {
        "id": "flightManifest",
        "title": "Flight manifest registered",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "100"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "flightCrew",
        "title": "Actual crew boarded",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "50"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Actual crew only; no companion appointment awarded.",
        "cap": 3
      },
      {
        "id": "flightFold",
        "title": "Aircraft folded",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "200"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "flightDeparture",
        "title": "Departure completed",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "300"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "flightCheckpoint",
        "title": "Fan checkpoint passed",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "100"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt.",
        "cap": 3
      },
      {
        "id": "flightLoop",
        "title": "Authorized holding loop completed",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "150"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt.",
        "cap": 3
      },
      {
        "id": "flightPersonality",
        "title": "Signature personality maneuver completed",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "300"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "flightApproach",
        "title": "Final approach",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "200"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "flightLanding",
        "title": "Landing completed",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "1000"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "flightFinding",
        "title": "Delivery finding recorded",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "500"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "flightDelivery",
        "title": "Successful direct, courier or expedited delivery",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "500"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "flightFan",
        "title": "Final effective non-default fan policy",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "100"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Once per fan; repeated adjustment does not repay.",
        "cap": 3
      },
      {
        "id": "flightDestination",
        "title": "Non-default destination actually served",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "200"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "flightFirstPilot",
        "title": "First completed flight by this personality",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "500"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Once per personality per run."
      },
      {
        "id": "flightResume",
        "title": "Flight continued after reorganization",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "500"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Once per flight, after actual progress resumes."
      },
      {
        "id": "heistCase",
        "title": "Heist case registered",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "100"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "heistSuspect",
        "title": "Actual suspect registered",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "50"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt.",
        "cap": 3
      },
      {
        "id": "heistTactic",
        "title": "Signature tactic identified",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "300"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Once at identification; waiting for escape earns nothing."
      },
      {
        "id": "heistFootprints",
        "title": "Footprints inspected",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "200"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Once per case."
      },
      {
        "id": "heistAlibi",
        "title": "Distinct innocent alibi",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "100"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt.",
        "cap": 2
      },
      {
        "id": "heistCatch",
        "title": "Successful player interception or amnesty",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "1000"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "No award for automatic return, skip, disable or cancellation."
      },
      {
        "id": "heistReturn",
        "title": "Stamp returned",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "500"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "heistReport",
        "title": "Case report filed",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "250"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "heistResume",
        "title": "Heist continued after reorganization",
        "category": "Extraordinary operations",
        "scope": "incident",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "500"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Once per case, after actual progress resumes."
      },
      {
        "id": "felineClean",
        "title": "Feline mess cleaned",
        "category": "Extraordinary operations",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "5000"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "One physical defecation or hairball removed by a manually driven Roomba during an active scored 3D run. No multiplier; practice earns trophies only."
      },
      {
        "id": "felineDelivery",
        "title": "Executive passenger delivered",
        "category": "Extraordinary operations",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "2500"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "One voluntary cat delivery per visit, completed during an active scored 3D run. Boarding alone awards nothing."
      },
      {
        "id": "golfUnderPar",
        "title": "Golf strokes under par",
        "category": "Extraordinary operations",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "10000"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each completed non-practice hole: max(0, par − strokes) × 10,000 during its active scored 3D run. No multiplier or deductions."
      },
      {
        "id": "custodialClean",
        "title": "Paper scrap swept up",
        "category": "Extraordinary operations",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "50"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "One actual scrap, at most ten per earned drive.",
        "cap": 10
      },
      {
        "id": "custodialComplete",
        "title": "Cleanliness certificate",
        "category": "Extraordinary operations",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "500"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Once after an earned drive with at least five seconds of actual movement.",
        "cap": 1
      },
      {
        "id": "custodialStandard",
        "title": "Small pest captured",
        "category": "Extraordinary operations",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "1000"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "One physically captured standard pest; at most twelve pests of all tiers per drive.",
        "cap": 12
      },
      {
        "id": "custodialAgile",
        "title": "Agile pest captured",
        "category": "Extraordinary operations",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "1500"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "One physically captured agile pest; at most twelve pests of all tiers per drive.",
        "cap": 12
      },
      {
        "id": "custodialExpert",
        "title": "Expert pest captured",
        "category": "Extraordinary operations",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "2000"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "One physically captured expert pest; at most twelve pests of all tiers per drive.",
        "cap": 12
      },
      {
        "id": "custodialEscape",
        "title": "Rare escape intercepted",
        "category": "Extraordinary operations",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "1000"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "An additional award for a captured pest with an escape opportunity.",
        "cap": 12
      },
      {
        "id": "moveCharter",
        "title": "Reorganization charter",
        "category": "Extraordinary operations",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "100"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "movePack",
        "title": "Room packed",
        "category": "Extraordinary operations",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "25"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt.",
        "cap": 8
      },
      {
        "id": "moveRoom",
        "title": "Room moved",
        "category": "Extraordinary operations",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "50"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt.",
        "cap": 8
      },
      {
        "id": "moveUnpack",
        "title": "Room unpacked",
        "category": "Extraordinary operations",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "25"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt.",
        "cap": 8
      },
      {
        "id": "moveAddress",
        "title": "Room address rebound",
        "category": "Extraordinary operations",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "10"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt.",
        "cap": 8
      },
      {
        "id": "movePartition",
        "title": "Room partition certified",
        "category": "Extraordinary operations",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "25"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt.",
        "cap": 8
      },
      {
        "id": "moveRoute",
        "title": "Directed route validated",
        "category": "Extraordinary operations",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "1"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt.",
        "cap": 56
      },
      {
        "id": "moveAmenity",
        "title": "Ninth amenity accommodated",
        "category": "Extraordinary operations",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "100"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "moveMinutes",
        "title": "Reorganization minutes filed",
        "category": "Extraordinary operations",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "100"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "moveResume",
        "title": "Interrupted work advanced afterward",
        "category": "Extraordinary operations",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "250"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Each actual completed occurrence, once per unique receipt."
      },
      {
        "id": "biography",
        "title": "Appointed companion biography inspected",
        "category": "Office literacy",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "25"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "First inspection of each actually appointed identity in this run."
      },
      {
        "id": "evidence",
        "title": "Procedural evidence kind inspected",
        "category": "Office literacy",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "5"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "First inspection of each kind of actual evidence in this run."
      },
      {
        "id": "department",
        "title": "Department inspected",
        "category": "Office literacy",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "10"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "First inspection of each department in this run."
      },
      {
        "id": "curiosity",
        "title": "Authored curiosity response inspected",
        "category": "Office literacy",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "20"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "First inspection of each authored response in this run."
      },
      {
        "id": "bingo",
        "title": "Bureaucratic Bingo",
        "category": "Achievements",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "500"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Every fresh set of numeral, Fizz, Buzz and FizzBuzz; collection resets after award."
      },
      {
        "id": "century",
        "title": "Century of Consequences",
        "category": "Achievements",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "10000"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Every 100 newly disclosed lines."
      },
      {
        "id": "committee",
        "title": "Appointment Committee",
        "category": "Achievements",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "2500"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Every ten appointments, including repeats."
      },
      {
        "id": "airline",
        "title": "Paper Airline",
        "category": "Achievements",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "25000"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Every five successful natural flights."
      },
      {
        "id": "affairs",
        "title": "Internal Affairs",
        "category": "Achievements",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "15000"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "Three player-resolved natural heists, once per run."
      },
      {
        "id": "spectrum",
        "title": "Full Spectrum of Improbability",
        "category": "Achievements",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "100000"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "All five rarities appointed, once per run."
      },
      {
        "id": "census",
        "title": "Personality Census",
        "category": "Achievements",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "250000"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "All thirteen pilot personalities completed, once per run."
      },
      {
        "id": "partitions",
        "title": "Partition Connoisseur",
        "category": "Achievements",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "25000"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "All twelve styles installed through scored reorganizations, once per run."
      },
      {
        "id": "departments",
        "title": "Departmental Completionist",
        "category": "Achievements",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "2000"
            },
            {
              "variable": "quantity"
            }
          ]
        },
        "eligibility": "All eight departments inspected, once per run."
      },
      {
        "id": "magnitude",
        "title": "Orders of Magnitude",
        "category": "Achievements",
        "scope": "flat",
        "formula": {
          "op": "multiply",
          "args": [
            {
              "constant": "1000"
            },
            {
              "variable": "threshold"
            }
          ]
        },
        "eligibility": "Once at each completed-line count 10, 100, 1,000 and subsequent powers of ten."
      },
      {
        "id": "dividend",
        "title": "Completion dividend",
        "category": "Completion dividend",
        "scope": "flat",
        "formula": {
          "op": "add",
          "args": [
            {
              "constant": "5000"
            },
            {
              "op": "multiply",
              "args": [
                {
                  "constant": "100"
                },
                {
                  "variable": "completed"
                }
              ]
            },
            {
              "op": "floorDivide",
              "args": [
                {
                  "variable": "netScore"
                },
                {
                  "constant": "10"
                }
              ]
            }
          ]
        },
        "eligibility": "Once after a positive-length mandate finishes and its incidents settle. Uses net score before this dividend; abandoned runs do not qualify."
      }
    ],
    "badges": [
      {
        "id": "fired",
        "title": "Involuntary Separation",
        "counter": "firings",
        "target": "1",
        "repeat": false,
        "description": "Be fired after messes block every route while the Roomba is still locked. Recognition only."
      },
      {
        "id": "frictionless-leadership",
        "title": "Frictionless Leadership",
        "counter": "frictionless-leadership",
        "target": "1",
        "repeat": false,
        "description": "Coat ten distinct square metres of floor in one drive. Retracing adds no area. Practice counts. Recognition only."
      },
      {
        "id": "controlled-slide",
        "title": "Controlled Slide",
        "counter": "controlled-slide",
        "target": "1",
        "repeat": false,
        "description": "Turn through 90 degrees while travelling one metre on polish without a collision. Practice counts. Recognition only."
      },
      {
        "id": "streamlined-procedure",
        "title": "Streamlined Procedure",
        "counter": "streamlined-procedure",
        "target": "1",
        "repeat": false,
        "description": "Finish under par after the played ball travels at least one Roomba diameter on effective polish. Practice counts. Recognition only."
      },
      {
        "id": "felineCleanup",
        "title": "Call of Duty",
        "counter": "felineCleanup",
        "target": "1",
        "repeat": false,
        "description": "Clean your first feline mess. Cosmetic trophy; practice is eligible."
      },
      {
        "id": "felineCleanupTen",
        "title": "Senior Sanitation Officer",
        "counter": "felineCleanupTen",
        "target": "1",
        "repeat": false,
        "description": "Clean ten feline messes across visits and practice drives. Cosmetic trophy; practice is eligible."
      },
      {
        "id": "felineDismissal",
        "title": "Motion to Dismiss",
        "counter": "felineDismissal",
        "target": "1",
        "repeat": false,
        "description": "Spray an approaching cat to protect the entire golf round. Cosmetic trophy; practice is eligible."
      },
      {
        "id": "felineChauffeur",
        "title": "Executive Chauffeur",
        "counter": "felineChauffeur",
        "target": "1",
        "repeat": false,
        "description": "Deliver a voluntary feline passenger to a sunny resting spot. Cosmetic trophy; practice is eligible."
      },
      {
        "id": "felineCaddie",
        "title": "Unauthorized Caddie",
        "counter": "felineCaddie",
        "target": "1",
        "repeat": false,
        "description": "Finish a cat-assisted hole after at least one player stroke. Cosmetic trophy; practice is eligible."
      },
      {
        "id": "pest-cockroach",
        "title": "Cockroach Offboarding",
        "counter": "pest:cockroach",
        "target": "1",
        "repeat": false,
        "description": "Capture a cockroach while driving the Roomba. Practice counts. Recognition only."
      },
      {
        "id": "pest-ant",
        "title": "Antitrust Division",
        "counter": "pest:ant",
        "target": "1",
        "repeat": false,
        "description": "Capture a ant while driving the Roomba. Practice counts. Recognition only."
      },
      {
        "id": "pest-house-spider",
        "title": "Web Services Terminated",
        "counter": "pest:house-spider",
        "target": "1",
        "repeat": false,
        "description": "Capture a house spider while driving the Roomba. Practice counts. Recognition only."
      },
      {
        "id": "pest-house-centipede",
        "title": "Headcount Reduction",
        "counter": "pest:house-centipede",
        "target": "1",
        "repeat": false,
        "description": "Capture a house centipede while driving the Roomba. Practice counts. Recognition only."
      },
      {
        "id": "pest-cricket",
        "title": "Silence Compliance",
        "counter": "pest:cricket",
        "target": "1",
        "repeat": false,
        "description": "Capture a cricket while driving the Roomba. Practice counts. Recognition only."
      },
      {
        "id": "pest-silverfish",
        "title": "Archive Protection",
        "counter": "pest:silverfish",
        "target": "1",
        "repeat": false,
        "description": "Capture a silverfish while driving the Roomba. Practice counts. Recognition only."
      },
      {
        "id": "pest-earwig",
        "title": "Listening Device Confiscated",
        "counter": "pest:earwig",
        "target": "1",
        "repeat": false,
        "description": "Capture a earwig while driving the Roomba. Practice counts. Recognition only."
      },
      {
        "id": "pest-woodlouse",
        "title": "Pillbug Reassignment",
        "counter": "pest:woodlouse",
        "target": "1",
        "repeat": false,
        "description": "Capture a woodlouse while driving the Roomba. Practice counts. Recognition only."
      },
      {
        "id": "pest-carpet-beetle",
        "title": "Textile Audit Closed",
        "counter": "pest:carpet-beetle",
        "target": "1",
        "repeat": false,
        "description": "Capture a carpet beetle while driving the Roomba. Practice counts. Recognition only."
      },
      {
        "id": "pest-millipede",
        "title": "Thousand-Step Exit",
        "counter": "pest:millipede",
        "target": "1",
        "repeat": false,
        "description": "Capture a millipede while driving the Roomba. Practice counts. Recognition only."
      },
      {
        "id": "pest-weevil",
        "title": "The Weevil Has Left the Building",
        "counter": "pest:weevil",
        "target": "1",
        "repeat": false,
        "description": "Capture a weevil while driving the Roomba. Practice counts. Recognition only."
      },
      {
        "id": "pest-stink-bug",
        "title": "Odor Complaint Resolved",
        "counter": "pest:stink-bug",
        "target": "1",
        "repeat": false,
        "description": "Capture a stink bug while driving the Roomba. Practice counts. Recognition only."
      },
      {
        "id": "pestTen",
        "title": "Tenured Exterminator",
        "counter": "pestTen",
        "target": "1",
        "repeat": false,
        "description": "Capture at least ten pests in one Roomba drive. Practice counts. Recognition only."
      },
      {
        "id": "holeInNone",
        "title": "Hole in None",
        "counter": "golfBallsCollected",
        "target": "1",
        "repeat": false,
        "description": "Drive the Roomba over a golf ball. Complete the course cleanup before completing the course. Roomba equipment-loss fine: 500 points. The trophy itself awards no points."
      },
      {
        "id": "raceLicense",
        "title": "Licensed to Sit",
        "counter": "races",
        "target": "1",
        "repeat": false,
        "description": "Complete a natural Grand Prix heat."
      },
      {
        "id": "raceLaurel",
        "title": "No Standing Ovation",
        "counter": "races",
        "target": "5",
        "repeat": false,
        "description": "Complete five natural Grand Prix heats."
      },
      {
        "id": "raceUnderdog",
        "title": "Against Bureaucratic Odds",
        "counter": "raceUnderdogs",
        "target": "1",
        "repeat": false,
        "description": "Support a Common winner against a Legendary or Mythic entrant."
      },
      {
        "id": "raceMove",
        "title": "Reclassified While Rolling",
        "counter": "raceMoves",
        "target": "1",
        "repeat": false,
        "description": "Finish a heat that resumed after an office reorganization."
      },
      {
        "id": "bingo",
        "title": "Bureaucratic Bingo",
        "counter": "bingo",
        "target": "1",
        "repeat": true,
        "award": "bingo",
        "description": "Complete a fresh set of numeral, Fizz, Buzz and FizzBuzz."
      },
      {
        "id": "century",
        "title": "Century of Consequences",
        "counter": "lines",
        "target": "100",
        "repeat": true,
        "award": "century",
        "description": "Disclose a century of output lines."
      },
      {
        "id": "committee",
        "title": "Appointment Committee",
        "counter": "appointments",
        "target": "10",
        "repeat": true,
        "award": "committee",
        "description": "Appoint ten companions. Repeats count."
      },
      {
        "id": "airline",
        "title": "Paper Airline",
        "counter": "flights",
        "target": "5",
        "repeat": true,
        "award": "airline",
        "description": "Complete five successful natural flights."
      },
      {
        "id": "affairs",
        "title": "Internal Affairs",
        "counter": "heists",
        "target": "3",
        "repeat": false,
        "award": "affairs",
        "description": "Resolve three natural heists by interception or amnesty."
      },
      {
        "id": "spectrum",
        "title": "Full Spectrum of Improbability",
        "counter": "rarities",
        "target": "5",
        "repeat": false,
        "award": "spectrum",
        "description": "Appoint all five rarities."
      },
      {
        "id": "census",
        "title": "Personality Census",
        "counter": "pilots",
        "target": "13",
        "repeat": false,
        "award": "census",
        "description": "Complete flights with every pilot personality, including the acting clerk."
      },
      {
        "id": "partitions",
        "title": "Partition Connoisseur",
        "counter": "partitions",
        "target": "12",
        "repeat": false,
        "award": "partitions",
        "description": "Install every partition style through scored moves."
      },
      {
        "id": "departments",
        "title": "Departmental Completionist",
        "counter": "departments",
        "target": "8",
        "repeat": false,
        "award": "departments",
        "description": "Inspect every department."
      },
      {
        "id": "magnitude",
        "title": "Orders of Magnitude",
        "counter": "magnitude",
        "target": "1",
        "repeat": true,
        "description": "Cross a power-of-ten completed-line milestone; award is 1,000 times the threshold."
      },
      {
        "id": "untouched",
        "title": "Not One Point",
        "counter": "untouched",
        "target": "1",
        "repeat": false,
        "description": "Stop a heist with a positive budget before its first debit. Recognition only."
      },
      {
        "id": "reappropriation",
        "title": "Reappropriation",
        "counter": "reappropriation",
        "target": "1",
        "repeat": false,
        "description": "Recover stolen points. Recognition only."
      },
      {
        "id": "authority",
        "title": "Temporary Executive Powers",
        "counter": "boosted",
        "target": "1",
        "repeat": false,
        "description": "Complete a boosted cycle. Recognition only."
      },
      {
        "id": "ratified",
        "title": "Ratified at Last",
        "counter": "completed",
        "target": "1",
        "repeat": false,
        "description": "Earn a completion dividend. Recognition only."
      },
      {
        "id": "legendary",
        "title": "Legendary Appointment",
        "counter": "legendary",
        "target": "1",
        "repeat": false,
        "description": "Receive a Legendary appointment. Recognition only."
      },
      {
        "id": "mythic",
        "title": "Mythic Appointment",
        "counter": "mythic",
        "target": "1",
        "repeat": false,
        "description": "Receive a Mythic appointment. Recognition only."
      }
    ]
  }
} as const;
