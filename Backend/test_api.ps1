$BASE_URL = "http://172.29.60.204:4000"

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "Test API Backend Liquor Shop" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# 1. Health Check
Write-Host "1. Health Check" -ForegroundColor Yellow
$response = Invoke-RestMethod -Uri "$BASE_URL/health" -Method Get
$response | ConvertTo-Json
Write-Host ""
Write-Host "---" -ForegroundColor Gray
Write-Host ""

# 2. Register Customer
Write-Host "2. Register Customer" -ForegroundColor Yellow
$registerData = @{
    name     = "Somchai Jaidee"
    email    = "somchai@example.com"
    password = "123456"
}
$registerBody = $registerData | ConvertTo-Json

$customerResponse = Invoke-RestMethod -Uri "$BASE_URL/api/auth/register" -Method Post -Body $registerBody -ContentType "application/json"
$customerResponse | ConvertTo-Json
$CUSTOMER_TOKEN = $customerResponse.token
Write-Host ""
Write-Host "Customer Token: $CUSTOMER_TOKEN" -ForegroundColor Green
Write-Host "---" -ForegroundColor Gray
Write-Host ""

# 3. Register Admin
Write-Host "3. Register Admin" -ForegroundColor Yellow
$adminRegisterData = @{
    name     = "Admin Liquor Shop"
    email    = "admin@liquorshop.com"
    password = "admin123"
}
$adminRegisterBody = $adminRegisterData | ConvertTo-Json

$adminResponse = Invoke-RestMethod -Uri "$BASE_URL/api/auth/register" -Method Post -Body $adminRegisterBody -ContentType "application/json"
$adminResponse | ConvertTo-Json
$ADMIN_TOKEN = $adminResponse.token
Write-Host ""
Write-Host "Admin Token: $ADMIN_TOKEN" -ForegroundColor Green
Write-Host ""
Write-Host "Auto-setting admin role..." -ForegroundColor Yellow
node scripts/setAdminRole.js
Write-Host "---" -ForegroundColor Gray
Write-Host ""

# 4. Login Customer
Write-Host "4. Login Customer" -ForegroundColor Yellow
$loginData = @{
    email    = "somchai@example.com"
    password = "123456"
}
$loginBody = $loginData | ConvertTo-Json

$customerLogin = Invoke-RestMethod -Uri "$BASE_URL/api/auth/login" -Method Post -Body $loginBody -ContentType "application/json"
$customerLogin | ConvertTo-Json
$CUSTOMER_TOKEN = $customerLogin.token
Write-Host ""
Write-Host "Customer Token: $CUSTOMER_TOKEN" -ForegroundColor Green
Write-Host "---" -ForegroundColor Gray
Write-Host ""

# 5. Login Admin
Write-Host "5. Login Admin" -ForegroundColor Yellow
$adminLoginData = @{
    email    = "admin@liquorshop.com"
    password = "admin123"
}
$adminLoginBody = $adminLoginData | ConvertTo-Json

$adminLogin = Invoke-RestMethod -Uri "$BASE_URL/api/auth/login" -Method Post -Body $adminLoginBody -ContentType "application/json"
$adminLogin | ConvertTo-Json
$ADMIN_TOKEN = $adminLogin.token
Write-Host ""
Write-Host "Admin Token: $ADMIN_TOKEN" -ForegroundColor Green
Write-Host "---" -ForegroundColor Gray
Write-Host ""

# 6. Get Profile
Write-Host "6. Get Customer Profile" -ForegroundColor Yellow
$headers = @{
    Authorization = "Bearer $CUSTOMER_TOKEN"
}
$profile = Invoke-RestMethod -Uri "$BASE_URL/api/auth/me" -Method Get -Headers $headers
$profile | ConvertTo-Json
Write-Host ""
Write-Host "---" -ForegroundColor Gray
Write-Host ""

# 7. List Products
Write-Host "7. List Products" -ForegroundColor Yellow
$products = Invoke-RestMethod -Uri "$BASE_URL/api/products" -Method Get
$products | ConvertTo-Json
Write-Host ""
Write-Host "---" -ForegroundColor Gray
Write-Host ""

# 8. Create Product
Write-Host "8. Create Product - Leo Beer" -ForegroundColor Yellow
Write-Host "NB: Requires image at .\test_images\leo_beer.jpg" -ForegroundColor Yellow
if (Test-Path ".\test_images\leo_beer.jpg") {
    $formData = @{
        name              = "Leo Beer 620ml"
        description       = "Thai Lager Beer 620ml"
        price             = "59"
        stock             = "200"
        alcoholPercentage = "5"
        category          = "beer"
        image             = Get-Item ".\test_images\leo_beer.jpg"
    }
    
    $productHeaders = @{
        Authorization = "Bearer $ADMIN_TOKEN"
    }
    
    try {
        $productResponse = Invoke-RestMethod -Uri "$BASE_URL/api/products" -Method Post -Headers $productHeaders -Form $formData
        $productResponse | ConvertTo-Json
        $PRODUCT_ID_1 = $productResponse._id
        Write-Host ""
        Write-Host "Product ID 1: $PRODUCT_ID_1" -ForegroundColor Green
    }
    catch {
        Write-Host "Error: $_" -ForegroundColor Red
    }
}
else {
    Write-Host "Image not found: .\test_images\leo_beer.jpg" -ForegroundColor Red
}
Write-Host ""
Write-Host "---" -ForegroundColor Gray
Write-Host ""

# 9. Create Order
Write-Host "9. Create Order" -ForegroundColor Yellow
if ($PRODUCT_ID_1) {
    $orderData = @{
        items = @(
            @{
                productId = $PRODUCT_ID_1
                quantity  = 2
            }
        )
    }
    $orderBody = $orderData | ConvertTo-Json -Depth 10
    
    $orderHeaders = @{
        Authorization  = "Bearer $CUSTOMER_TOKEN"
        "Content-Type" = "application/json"
    }
    
    try {
        $orderResponse = Invoke-RestMethod -Uri "$BASE_URL/api/orders" -Method Post -Headers $orderHeaders -Body $orderBody
        $orderResponse | ConvertTo-Json
    }
    catch {
        Write-Host "Error: $_" -ForegroundColor Red
    }
}
else {
    Write-Host "Skip Create Order (No Product ID)" -ForegroundColor Red
}
Write-Host ""
Write-Host "---" -ForegroundColor Gray
Write-Host ""

# 10. Get My Orders
Write-Host "10. Get My Orders" -ForegroundColor Yellow
$myOrders = Invoke-RestMethod -Uri "$BASE_URL/api/orders/me" -Method Get -Headers $headers
$myOrders | ConvertTo-Json
Write-Host ""
Write-Host "---" -ForegroundColor Gray
Write-Host ""

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "Test Completed" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
