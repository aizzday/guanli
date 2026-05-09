import { NextRequest, NextResponse } from 'next/server'

const foodDatabase = [
  {
    label: '苹果',
    category: 'Generic foods',
    nutrients: {
      ENERC_KCAL: 52,
      PROCNT: 0.26,
      FAT: 0.17,
      CHOCDF: 13.81
    }
  },
  {
    label: '鸡蛋',
    category: 'Generic foods',
    nutrients: {
      ENERC_KCAL: 78,
      PROCNT: 6.28,
      FAT: 5.3,
      CHOCDF: 0.56
    }
  },
  {
    label: '鸡胸肉',
    category: 'Generic foods',
    nutrients: {
      ENERC_KCAL: 165,
      PROCNT: 31,
      FAT: 3.6,
      CHOCDF: 0
    }
  },
  {
    label: '三文鱼',
    category: 'Generic foods',
    nutrients: {
      ENERC_KCAL: 208,
      PROCNT: 20,
      FAT: 13,
      CHOCDF: 0
    }
  },
  {
    label: '燕麦粥',
    category: 'Generic foods',
    nutrients: {
      ENERC_KCAL: 150,
      PROCNT: 5,
      FAT: 3,
      CHOCDF: 27
    }
  }
]

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const name = searchParams.get('name')?.trim()

  if (!name) {
    return NextResponse.json({ error: '请提供 name 查询参数' }, { status: 400 })
  }

  const normalized = name.toLowerCase()
  const match = foodDatabase.find((item) => item.label.toLowerCase() === normalized)
    || foodDatabase.find((item) => item.label.toLowerCase().includes(normalized) || normalized.includes(item.label.toLowerCase()))

  return NextResponse.json({
    query: name,
    count: match ? 1 : 0,
    hints: match
      ? [
          {
            food: match,
            measures: [
              {
                uri: 'http://www.edamam.com/ontologies/edamam.owl#Measure_gram',
                label: '100 g'
              }
            ],
            foodId: `food_${match.label}`
          }
        ]
      : [],
    parsed: match
      ? [
          {
            food: match,
            measure: '100 g',
            quantity: 1
          }
        ]
      : [],
    source: process.env.EDAMAM_API_KEY
      ? 'Edamam-compatible (mock response)' 
      : process.env.FATSECRET_API_KEY
      ? 'FatSecret-compatible (mock response)'
      : 'mock-response'
  })
}
