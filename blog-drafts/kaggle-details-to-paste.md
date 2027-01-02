# Kaggle details to paste

Dataset page: https://www.kaggle.com/datasets/zubairhussain786/clickcrowd-50m (Data Card, then Metadata at the bottom, then the edit pencils)

**Author name:** Zubair Hussain

**Bio:** I build websites and Sightline (https://sightaud.com), a tool that audits them for SEO, speed and AI search. Portfolio and contact: https://zubairhussain.xyz

**Temporal coverage start:** 01/24/2013
**Temporal coverage end:** 04/29/2015
**Geospatial coverage:** Worldwide (visitors to one English-language US website)

**DOI:** 10.1038/s41597-021-00934-7 (the paper behind the real headline tests)

**Collection methodology:** Upworthy showed random visitors different headlines for the same story and picture, and counted views and clicks. HTML was removed, and tests with under 10 clicks or headlines with under 100 views were left out. The 50 million searches are simulated by code and are not records of real people.

## Column details

Data Card, Data Explorer, choose the file, Column tab, then the edit pencil next to each column.

### title_tests_train.parquet, title_tests_validation.parquet, title_tests_test.parquet

- `test_id`: The A/B test this headline ran in
- `title`: Headline text, HTML removed
- `impressions`: Visitors who were shown this headline
- `clicks`: Visitors who clicked this headline
- `ctr`: Click-through rate: clicks divided by impressions
- `test_ctr`: Click rate of the whole test
- `relative_ctr`: Smoothed ctr / test_ctr. Above 1 beat its rivals
- `date`: When the A/B test was created (2013 to 2015)

### headline_pairs_benchmark.csv

- `pair_id`: Number of the pair, 1 to 400
- `headline_a`: First headline shown to the model
- `headline_b`: Second headline, tested on the same story with the same picture
- `winner`: A or B: the headline with the clearly higher click rate

### result_pages.parquet

- `page_id`: Id of the simulated results page. Joins result_pages to the searches files
- `position`: Place on the results page, 1 (top) to 10
- `title`: Real headline from the training split
- `appeal`: Log click rate against its rivals, pulled towards zero for small tests
- `ai_overview`: Whether an AI answer was showing
- `simulated_clicks`: Clicks this result got from 10,000 simulated searchers
- `simulated_ctr`: simulated_clicks divided by 10,000

### searches-00.parquet to searches-09.parquet (same columns in all 10)

- `page_id`: Id of the simulated results page. Joins result_pages to the searches files
- `searcher_id`: Simulated person, 0 to 9999
- `searcher_type`: One of five searcher types
- `results_seen`: How many results they looked at
- `clicked_position`: Position clicked, 0 for no click

## Discussion 1
Title: Can you beat 76.5%? Pick the headline that got more clicks

I'm Zubair, and I made this dataset. Here is a small challenge for it.

Two headlines ran for the same story, with the same picture, in front of random visitors. Which one got more clicks? On pairs with a clear winner:

| Method | Full test set (6,193 pairs) |
|---|---:|
| Coin toss | 50.0% |
| Always the longer headline | 55.1% |
| TF-IDF + ridge | 65.9% |
| ClickCrowd (DistilBERT cut to 4 layers) | 76.5% |

I also tried large language models on 400 of the pairs. GPT-6.3 Astra got 76.8% and Gemini 4 Argon 73.0%, with no training. ClickCrowd got 77.8% on the same 400. Scores on 400 pairs can be off by about 4 points, so I'd call the top two level.

The [starter notebook](https://www.kaggle.com/code/zubairhussain786/can-you-beat-76-5-pick-the-winning-headline) has the scoring code, so you only need to change one cell. The [language model test](https://www.kaggle.com/benchmarks/tasks/zubairhussain786/clickcrowd-pick-the-winning-headline) is public too.

Things I haven't tried: a bigger encoder, training on pairs, and mixing TF-IDF with the model. If you try one, post your score here, even if it's worse. Please tune on validation and use the test set once.

## Discussion 2
Title: Question headlines got about 10% fewer clicks. Why?

I compared headlines inside each A/B test, first on the training tests and then on the test split.

| Headline has | First look | Second check |
|---|---:|---:|
| A question mark | -10% | -9% |
| An exclamation mark | -8% | -12% |
| A colon | -7% | -9% |
| "You" or "your" | 0% | 0% |
| A number | +6% | +7% |
| "She" or "her" | +11% | +8% |

The question mark surprised me, because so many guides recommend asking a question.

There's a catch. Visitors were random, but editors chose when to write a question. Maybe they used one when the story was weak. I don't know how to separate the two with this data alone.

Two questions for you:

1. How would you test whether the question mark itself is the problem?
2. Have you seen the same thing on your own site or in newer data?

The code is in [this notebook](https://www.kaggle.com/code/zubairhussain786/do-question-headlines-get-more-clicks-17-habits).
