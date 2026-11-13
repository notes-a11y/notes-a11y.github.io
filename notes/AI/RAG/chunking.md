# Chunking Strategies

## 1. Fixed size  

Divides text into uniform lengths (often with a 10–20% overlap). Fast and simple, though it can split sentences or ideas mid-thought.

## 2. Recursive Chunking  

Splits text using a prioritized list of separators (such as paragraphs, newlines, and sentences) until chunks fit a target size. A reliable baseline for general and mixed text.

## 3. Semantic Chunking  

Uses embedding similarity, neural models, or LLMs/agents to detect topic shifts and group topically related text, offering high coherence at higher compute cost

## 4. Hybrid Chunking


## 6. Comparison table

The table summarizes the main trade-offs. "Cost" refers broadly to
preprocessing and operational complexity, not a fixed monetary amount.

| Algorithm / strategy | Boundary basis | Main benefits | Main drawbacks | Relative cost / complexity | Typical fit |
|---                |---|---|---|---|---|
| Fixed-size        | Fixed token or character count | Simple, predictable, and fast | Breaks ideas and structure | Low | Baseline, uniform text |
| Sliding window    | Fixed size plus overlap | Carries context across boundaries | Duplication and redundant retrieval | Low | Continuous prose |
| Sentence-based    | Sentence boundaries | Keeps sentences intact | Sentence segmentation errors; topic splits remain | Low-medium | Articles, FAQs |
| Paragraph-based   | Paragraph boundaries | Preserves complete thoughts | Highly variable sizes | Low | Well-formatted prose |
| Recursive         | Hierarchy of separators | Preserves larger units when possible | Heuristic; format dependent | Low-medium | General-purpose corpus |
| Structure-aware   | Sections, headings, lists, document elements | Respects document organization; useful metadata | Parser effort and malformed-source edge cases | Medium-high | Manuals, reports, HTML |
| Semantic          | Similarity/topic shifts between adjacent units | Topic-coherent boundaries | Extra embedding work; threshold sensitivity | Medium-high | Topic-changing prose |
| Topic / clustering-based | Vector clusters of related units | Groups thematic content | Can lose order and local context | High | Thematic collections |
| Hierarchical      | Multiple nested chunk levels | Precise retrieval plus broader context | More complex indexing and retrieval | Medium-high | Books, long documents |
| Late chunking     | Contextual token embeddings pooled by chunk | Chunk vectors retain surrounding context | Specialized model support and compute | High | Long-context documents |
| Small-to-big / parent-child | Small child plus larger parent | Precise match with richer generation context | Parent mapping and context bloat | Medium | Technical content, FAQs |
| Query-aware / adaptive | Query- or content-dependent granularity | Adapts to different question types | More moving parts and latency | High | Mature, varied RAG workloads |
| Layout-aware      | Page regions and visual reading order | Handles columns, captions, and page layout | OCR/layout errors and tooling needs | High | Scanned or complex PDFs |
| Table-aware       | Table, row group, and header structure | Keeps cell values tied to headers | Irregular tables and footnotes are hard | Medium-high | Data-heavy reports |
| Code-aware        | Syntax tree, functions, classes, modules | Preserves code units and identifiers | Language parsers; cross-file context remains | Medium-high | Code RAG |
| Proposition-based | Atomic extracted facts | Focused fact retrieval | Extraction cost, loss of nuance, fragmentation | High | Fact-dense knowledge bases |