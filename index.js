const express = require('express')
const cors = require('cors');
const fs = require('fs')
const path = require('path')
const app = express()

app.use(express.json())
app.use(cors());

const PORT = 3000
const USERS_FILE = path.join(__dirname, 'users.jsonl')
const PRODUCTS_FILE = path.join(__dirname, 'products.jsonl')
const CART_FILE = path.join(__dirname, 'carts.jsonl')
const ORDERS_FILE = path.join(__dirname, 'orders.jsonl')
const REVIEWS_FILE = path.join(__dirname, 'reviews.jsonl')

// Serve static images
const IMAGES_DIR = path.join(__dirname, 'images')
if (!fs.existsSync(IMAGES_DIR)) {
  fs.mkdirSync(IMAGES_DIR)
}
app.use('/images', express.static(IMAGES_DIR))

function readUsers() {
  if (!fs.existsSync(USERS_FILE)) {
    return []
  }
  const data = fs.readFileSync(USERS_FILE, 'utf8').trim()
  if (!data) {
    return []
  }
  return data.split('\n').map(line => JSON.parse(line))
}

function writeUsers(users) {
  const data = users.map(u => JSON.stringify(u)).join('\n')
  fs.writeFileSync(USERS_FILE, data)
}

function readProducts() {
  if (!fs.existsSync(PRODUCTS_FILE)) {
    return []
  }
  const data = fs.readFileSync(PRODUCTS_FILE, 'utf8').trim()
  if (!data) {
    return []
  }
  return data.split('\n').map(line => JSON.parse(line))
}

function writeProducts(products) {
  const data = products.map(p => JSON.stringify(p)).join('\n')
  fs.writeFileSync(PRODUCTS_FILE, data)
}

function readCarts() {
  if (!fs.existsSync(CART_FILE)) {
    return []
  }
  const data = fs.readFileSync(CART_FILE, 'utf8').trim()
  if (!data) {
    return []
  }
  return data.split('\n').map(line => JSON.parse(line))
}

function writeCarts(carts) {
  const data = carts.map(c => JSON.stringify(c)).join('\n')
  fs.writeFileSync(CART_FILE, data)
}

function readOrders() {
  if (!fs.existsSync(ORDERS_FILE)) {
    return []
  }
  const data = fs.readFileSync(ORDERS_FILE, 'utf8').trim()
  if (!data) {
    return []
  }
  return data.split('\n').map(line => JSON.parse(line))
}

function writeOrders(orders) {
  const data = orders.map(o => JSON.stringify(o)).join('\n')
  fs.writeFileSync(ORDERS_FILE, data)
}

function readReviews() {
  if (!fs.existsSync(REVIEWS_FILE)) {
    return []
  }
  const data = fs.readFileSync(REVIEWS_FILE, 'utf8').trim()
  if (!data) {
    return []
  }
  return data.split('\n').map(line => JSON.parse(line))
}

function writeReviews(reviews) {
  const data = reviews.map(r => JSON.stringify(r)).join('\n')
  fs.writeFileSync(REVIEWS_FILE, data)
}

app.post('/users/signup', (req, res) => {
  const users = readUsers()
  const { username, password } = req.body
  if (!username || !password) {
    return res.status(400).json({ error: 'username과 password를 모두 입력하세요.' })
  }
  const exists = users.find(u => u.username === username)
  if (exists) {
    return res.status(400).json({ error: '이미 존재하는 사용자입니다.' })
  }
  const newUser = {
    id: Date.now().toString(),
    username,
    password,
    createdAt: new Date().toISOString()
  }
  users.push(newUser)
  writeUsers(users)
  res.json({ message: '회원가입 성공', user: { id: newUser.id, username: newUser.username } })
})

app.post('/users/login', (req, res) => {
  const users = readUsers()
  const { username, password } = req.body
  if (!username || !password) {
    return res.status(400).json({ error: 'username과 password를 모두 입력하세요.' })
  }
  const user = users.find(u => u.username === username && u.password === password)
  if (!user) {
    return res.status(401).json({ error: '로그인 실패' })
  }
  res.json({ message: '로그인 성공', user: { id: user.id, username: user.username } })
})

app.get('/products', (req, res) => {
  let products = readProducts()

  // 카테고리 필터링
  if (req.query.category) {
    products = products.filter(p => p.category === req.query.category)
  }

  // 검색 기능 (이름 또는 설명에서 검색)
  if (req.query.search) {
    const searchTerm = req.query.search.toLowerCase()
    products = products.filter(p =>
      p.name.toLowerCase().includes(searchTerm) ||
      (p.description && p.description.toLowerCase().includes(searchTerm))
    )
  }

  // 가격 범위 필터링
  if (req.query.minPrice) {
    products = products.filter(p => p.price >= parseInt(req.query.minPrice))
  }
  if (req.query.maxPrice) {
    products = products.filter(p => p.price <= parseInt(req.query.maxPrice))
  }

  // 정렬
  const sortBy = req.query.sortBy || 'createdAt'
  const sortOrder = req.query.sortOrder || 'desc'
  products.sort((a, b) => {
    let aVal = a[sortBy]
    let bVal = b[sortBy]
    if (sortOrder === 'asc') {
      return aVal > bVal ? 1 : -1
    } else {
      return aVal < bVal ? 1 : -1
    }
  })

  // 페이지네이션
  const page = parseInt(req.query.page) || 1
  const limit = parseInt(req.query.limit) || 10
  const startIndex = (page - 1) * limit
  const endIndex = page * limit

  const result = {
    totalItems: products.length,
    totalPages: Math.ceil(products.length / limit),
    currentPage: page,
    itemsPerPage: limit,
    products: products.slice(startIndex, endIndex)
  }

  res.json(result)
})

// 카테고리 목록 조회
app.get('/categories', (req, res) => {
  const products = readProducts()
  const categories = [...new Set(products.map(p => p.category))]
  res.json(categories)
})

app.post('/products', (req, res) => {
  const products = readProducts()
  const { name, price, category, description, stock, rating, image, thumbnail } = req.body
  if (!name || price == null) {
    return res.status(400).json({ error: '상품명과 가격을 모두 입력하세요.' })
  }
  const newProduct = {
    id: Date.now().toString(),
    name,
    price,
    category: category || '기타',
    description: description || '',
    stock: stock || 0,
    rating: rating || 0,
    image: image || '',
    thumbnail: thumbnail || '',
    createdAt: new Date().toISOString()
  }
  products.push(newProduct)
  writeProducts(products)
  res.json(newProduct)
})

app.get('/products/:id', (req, res) => {
  const products = readProducts()
  const product = products.find(p => p.id === req.params.id)
  if (!product) {
    return res.status(404).json({ error: '상품을 찾을 수 없습니다.' })
  }
  res.json(product)
})

app.put('/products/:id', (req, res) => {
  const products = readProducts()
  const index = products.findIndex(p => p.id === req.params.id)
  if (index === -1) {
    return res.status(404).json({ error: '상품을 찾을 수 없습니다.' })
  }
  const { name, price, category, description, stock, rating, image, thumbnail } = req.body
  if (name) products[index].name = name
  if (price != null) products[index].price = price
  if (category) products[index].category = category
  if (description) products[index].description = description
  if (stock != null) products[index].stock = stock
  if (rating != null) products[index].rating = rating
  if (image) products[index].image = image
  if (thumbnail) products[index].thumbnail = thumbnail
  writeProducts(products)
  res.json(products[index])
})

app.delete('/products/:id', (req, res) => {
  const products = readProducts()
  const newProducts = products.filter(p => p.id !== req.params.id)
  if (newProducts.length === products.length) {
    return res.status(404).json({ error: '상품을 찾을 수 없습니다.' })
  }
  writeProducts(newProducts)
  res.json({ success: true })
})

app.get('/cart', (req, res) => {
  const carts = readCarts()
  const { userId } = req.query
  if (!userId) {
    return res.status(400).json({ error: 'userId 쿼리 파라미터가 필요합니다.' })
  }
  const userCart = carts.filter(c => c.userId === userId)
  res.json(userCart)
})

app.post('/cart', (req, res) => {
  const carts = readCarts()
  const { userId, productId, quantity } = req.body
  if (!userId || !productId || !quantity) {
    return res.status(400).json({ error: 'userId, productId, quantity를 모두 입력하세요.' })
  }
  const existing = carts.find(c => c.userId === userId && c.productId === productId)
  if (existing) {
    existing.quantity += quantity
    writeCarts(carts)
    return res.json(existing)
  }
  const newCartItem = {
    id: Date.now().toString(),
    userId,
    productId,
    quantity
  }
  carts.push(newCartItem)
  writeCarts(carts)
  res.json(newCartItem)
})

app.put('/cart/:id', (req, res) => {
  const carts = readCarts()
  const index = carts.findIndex(c => c.id === req.params.id)
  if (index === -1) {
    return res.status(404).json({ error: '장바구니 아이템을 찾을 수 없습니다.' })
  }
  const { quantity } = req.body
  if (quantity == null) {
    return res.status(400).json({ error: 'quantity가 필요합니다.' })
  }
  carts[index].quantity = quantity
  writeCarts(carts)
  res.json(carts[index])
})

app.delete('/cart/:id', (req, res) => {
  const carts = readCarts()
  const newCarts = carts.filter(c => c.id !== req.params.id)
  if (newCarts.length === carts.length) {
    return res.status(404).json({ error: '장바구니 아이템을 찾을 수 없습니다.' })
  }
  writeCarts(newCarts)
  res.json({ success: true })
})

// 주문 목록 조회 (사용자별)
app.get('/orders', (req, res) => {
  const orders = readOrders()
  const { userId } = req.query
  if (!userId) {
    return res.status(400).json({ error: 'userId 쿼리 파라미터가 필요합니다.' })
  }
  const userOrders = orders.filter(o => o.userId === userId)
  res.json(userOrders)
})

// 주문 생성
app.post('/orders', (req, res) => {
  const orders = readOrders()
  const products = readProducts()
  const { userId, items, shippingAddress } = req.body

  if (!userId || !items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'userId와 items가 필요합니다.' })
  }

  // 총액 계산 및 상품 재고 확인
  let totalAmount = 0
  const orderItems = []

  for (const item of items) {
    const product = products.find(p => p.id === item.productId)
    if (!product) {
      return res.status(404).json({ error: `상품 ${item.productId}를 찾을 수 없습니다.` })
    }
    if (product.stock < item.quantity) {
      return res.status(400).json({ error: `${product.name}의 재고가 부족합니다.` })
    }
    orderItems.push({
      productId: item.productId,
      productName: product.name,
      quantity: item.quantity,
      price: product.price
    })
    totalAmount += product.price * item.quantity

    // 재고 감소
    product.stock -= item.quantity
  }

  writeProducts(products)

  const newOrder = {
    id: `order${Date.now()}`,
    userId,
    items: orderItems,
    totalAmount,
    status: '주문완료',
    orderDate: new Date().toISOString(),
    shippingAddress: shippingAddress || ''
  }

  orders.push(newOrder)
  writeOrders(orders)

  // 주문 완료 후 해당 사용자의 장바구니 비우기 (선택사항)
  const carts = readCarts()
  const newCarts = carts.filter(c => c.userId !== userId)
  writeCarts(newCarts)

  res.json(newOrder)
})

// 특정 주문 조회
app.get('/orders/:id', (req, res) => {
  const orders = readOrders()
  const order = orders.find(o => o.id === req.params.id)
  if (!order) {
    return res.status(404).json({ error: '주문을 찾을 수 없습니다.' })
  }
  res.json(order)
})

// 주문 상태 업데이트
app.patch('/orders/:id/status', (req, res) => {
  const orders = readOrders()
  const index = orders.findIndex(o => o.id === req.params.id)
  if (index === -1) {
    return res.status(404).json({ error: '주문을 찾을 수 없습니다.' })
  }
  const { status } = req.body
  if (!status) {
    return res.status(400).json({ error: 'status가 필요합니다.' })
  }
  orders[index].status = status
  writeOrders(orders)
  res.json(orders[index])
})

// 주문 취소
app.delete('/orders/:id', (req, res) => {
  const orders = readOrders()
  const products = readProducts()
  const orderIndex = orders.findIndex(o => o.id === req.params.id)

  if (orderIndex === -1) {
    return res.status(404).json({ error: '주문을 찾을 수 없습니다.' })
  }

  const order = orders[orderIndex]

  // 재고 복구
  for (const item of order.items) {
    const product = products.find(p => p.id === item.productId)
    if (product) {
      product.stock += item.quantity
    }
  }

  writeProducts(products)
  orders.splice(orderIndex, 1)
  writeOrders(orders)

  res.json({ success: true, message: '주문이 취소되었습니다.' })
})

// 특정 상품의 리뷰 조회
app.get('/products/:id/reviews', (req, res) => {
  const reviews = readReviews()
  const productReviews = reviews.filter(r => r.productId === req.params.id)
  res.json(productReviews)
})

// 리뷰 작성
app.post('/reviews', (req, res) => {
  const reviews = readReviews()
  const users = readUsers()
  const products = readProducts()
  const { productId, userId, rating, comment } = req.body

  if (!productId || !userId || !rating) {
    return res.status(400).json({ error: 'productId, userId, rating이 필요합니다.' })
  }

  const user = users.find(u => u.id === userId)
  if (!user) {
    return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' })
  }

  const product = products.find(p => p.id === productId)
  if (!product) {
    return res.status(404).json({ error: '상품을 찾을 수 없습니다.' })
  }

  const newReview = {
    id: `review${Date.now()}`,
    productId,
    userId,
    username: user.username,
    rating,
    comment: comment || '',
    createdAt: new Date().toISOString()
  }

  reviews.push(newReview)
  writeReviews(reviews)

  // 상품 평점 재계산
  const productReviews = reviews.filter(r => r.productId === productId)
  const avgRating = productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length
  product.rating = Math.round(avgRating * 10) / 10
  writeProducts(products)

  res.json(newReview)
})

// 리뷰 수정
app.put('/reviews/:id', (req, res) => {
  const reviews = readReviews()
  const index = reviews.findIndex(r => r.id === req.params.id)
  if (index === -1) {
    return res.status(404).json({ error: '리뷰를 찾을 수 없습니다.' })
  }

  const { rating, comment } = req.body
  if (rating != null) reviews[index].rating = rating
  if (comment != null) reviews[index].comment = comment

  writeReviews(reviews)

  // 상품 평점 재계산
  const products = readProducts()
  const productReviews = reviews.filter(r => r.productId === reviews[index].productId)
  const avgRating = productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length
  const product = products.find(p => p.id === reviews[index].productId)
  if (product) {
    product.rating = Math.round(avgRating * 10) / 10
    writeProducts(products)
  }

  res.json(reviews[index])
})

// 리뷰 삭제
app.delete('/reviews/:id', (req, res) => {
  const reviews = readReviews()
  const reviewIndex = reviews.findIndex(r => r.id === req.params.id)

  if (reviewIndex === -1) {
    return res.status(404).json({ error: '리뷰를 찾을 수 없습니다.' })
  }

  const productId = reviews[reviewIndex].productId
  reviews.splice(reviewIndex, 1)
  writeReviews(reviews)

  // 상품 평점 재계산
  const products = readProducts()
  const productReviews = reviews.filter(r => r.productId === productId)
  const product = products.find(p => p.id === productId)
  if (product) {
    if (productReviews.length > 0) {
      const avgRating = productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length
      product.rating = Math.round(avgRating * 10) / 10
    } else {
      product.rating = 0
    }
    writeProducts(products)
  }

  res.json({ success: true })
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
