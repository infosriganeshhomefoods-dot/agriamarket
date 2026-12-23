// Power Query M Script — AgriMarket Intelligence AI 2.0 Star Schema Ingestion
// Update BasePath below to your local repository's powerbi/data/ folder path.
let
    BasePath = "C:\Users\CHINNU\Documents\chiinu\OneDrive\Desktop\SUJJUSOFTWARESOLUTIONS\Pravallika Team\project\powerbi\data\",

    Source = Csv.Document(
        File.Contents(BasePath & "FactMarketPrices.csv"),
        [Delimiter=",", Columns=19, Encoding=65001, QuoteStyle=QuoteStyle.Csv]
    ),
    PromotedHeaders = Table.PromoteHeaders(Source, [PromoteAllScalars=true]),
    ChangedTypes = Table.TransformColumnTypes(PromotedHeaders, {
        {"DateKey", Int64.Type},
        {"CropKey", Int64.Type},
        {"MarketKey", Int64.Type},
        {"date", type date},
        {"state", type text},
        {"district", type text},
        {"market", type text},
        {"crop", type text},
        {"variety", type text},
        {"grade", type text},
        {"min_price", Currency.Type},
        {"max_price", Currency.Type},
        {"modal_price", Currency.Type},
        {"price_spread", Currency.Type},
        {"price_spread_pct", type number},
        {"temp_max", type number},
        {"temp_min", type number},
        {"rain_mm", type number},
        {"source_classification", type text}
    }),
    FilteredValid = Table.SelectRows(ChangedTypes, each [modal_price] > 0 and [min_price] <= [modal_price] and [modal_price] <= [max_price])
in
    FilteredValid
