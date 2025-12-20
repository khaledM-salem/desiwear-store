type Product = {
  id: number
  slug: string
  name: string
  price: number
  image: string
  description?: string
  category: string
  tags?: string[]
  popularity?: number
  releasedAt?: string
}

export type { Product }
