using GoodHamburger.Infra.IoC;
using GoodHamburgerAPI.Middlewares;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new()
    {
        Title = "Good Hamburger API",
        Version = "v1",
        Description = "API para gerenciamento de pedidos da lanchonete Good Hamburger."
    });

    var xmlFile = $"{System.Reflection.Assembly.GetExecutingAssembly().GetName().Name}.xml";
    var xmlPath = Path.Combine(AppContext.BaseDirectory, xmlFile);
    if (File.Exists(xmlPath))
        options.IncludeXmlComments(xmlPath);
});

builder.Services.AddInfrastructure(builder.Configuration);

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngular", policy =>
    {
        policy.WithOrigins(
                  "http://localhost:4200",   // Angular (web) e app mobile no navegador (ng serve)
                  "http://localhost:8100",   // app mobile via `ionic serve`
                  "http://localhost",        // app mobile instalado no Android (Capacitor, esquema http)
                  "https://localhost",       // Capacitor Android (esquema https padrão)
                  "capacitor://localhost")   // Capacitor iOS
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowAngular");

app.UseMiddleware<ExceptionMiddleware>();

// Em desenvolvimento não redireciona HTTP → HTTPS: o app mobile chama http://<ip>:5247,
// e o navegador/celular bloqueia o redirecionamento (e não confia no certificado de dev).
if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}

app.UseAuthorization();

app.MapControllers();

app.Run();
