export interface Post {
  _id: string
  title: string
  slug: string
  mainImage: {
    _ref: string
    asset: {
      url: string
      lqip?: string
      dominant?: {
        background: string
        foreground: string
      }
    }
  }
  publishedAt: string
  description: string
  categories?: string[]
  readingTime: number
  mood: 'happy' | 'sad' | 'neutral'
}

export interface PostDetail extends Post {
  body: any
  headings: any[]
  related?: Post[]
}
