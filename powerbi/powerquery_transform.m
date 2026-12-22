// Power Query M Script — FactMarketPrices Star Schema Ingestion
let
    Source = Csv.Document(
        File.Contents("agrimarket_powerbi_sample.csv"),
        [Delimiter=",", Columns=11, Encoding=65001, QuoteStyle=QuoteStyle.None]
    ),
    PromotedHeaders = Table.PromoteHeaders(Source, [PromoteAllScalars=true]),
    ChangedTypes = Table.TransformColumnTypes(PromotedHeaders, {
        {"crop", type text},
        {"market", type text},
        {"district", type text},
        {"date", type date},
        {"modal_price", Currency.Type},
        {"arrivals", Int64.Type},
        {"usual_arrivals", Int64.Type},
        {"forecast_low", Currency.Type},
        {"forecast_mid", Currency.Type},
        {"forecast_high", Currency.Type},
        {"source", type text}
    }),
    FilteredValid = Table.SelectRows(ChangedTypes, each [modal_price] > 0 and [arrivals] >= 0),
    AddedSupplyRatio = Table.AddColumn(FilteredValid, "SupplyRatio", each [arrivals] / [usual_arrivals], type number)
in
    AddedSupplyRatio
