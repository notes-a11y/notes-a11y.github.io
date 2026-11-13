# Retrieval-Augmented Generation (RAG) — Step-by-Step Guide

## 1. What is RAG?

**Retrieval-Augmented Generation (RAG)**   
is an AI architecture that combines information retrieval with a Large Language Model (LLM).

Instead of relying only on knowledge learned during model training, a RAG system retrieves relevant information from an external knowledge source and provides it to the LLM before generating an answer.

**RAG = Retrieval + Augmentation + Generation**

- **Retrieval:** Find relevant information from a knowledge base.
- **Augmentation:** Add the retrieved information to the user's prompt.
- **Generation:** Use an LLM to generate an answer grounded in the provided context.

## 2. High-level RAG architecture

A RAG application usually has two major pipelines:

1. **Data ingestion pipeline:**   
Prepares documents and stores them in a searchable knowledge base.
2. **Query pipeline:**   
Retrieves relevant information and uses it to generate an answer.
  

```text
DATA INGESTION PIPELINE

 Documents / PDFs / Websites / Databases
                    |
                    v
             Document Loading
                    |
                    v
          Cleaning & Preprocessing
                    |
                    v
              Document Chunking
                    |
                    v
            Generate Embeddings
                    |
                    v
             Vector Database
                    |
                    |
               QUERY PIPELINE
                    |
                    v
                User Query
                    |
                    v
              Query Embedding
                    |
                    v
        Similarity Search / Retrieval
                    |
                    v
              Re-ranking
                    |
                    v
          Context Augmentation
                    |
                    v
                   LLM
                    |
                    v
        Validation / Citations
                    |
                    v
               Final Answer
```

---

# Part 1: Data Ingestion Pipeline

The ingestion pipeline prepares documents so that an AI application can search and retrieve relevant information.

## Step 1: Data collection

Collect data from the sources that contain the knowledge your application needs.

Examples:

- PDF documents
- Word documents
- Excel files
- Websites
- Text files
- Databases
- APIs
- Internal company documentation

**Example — HR chatbot**

You might collect:

- Employee handbook
- Leave policy
- Salary policy
- Company rules
- Holiday calendar

Together, these documents form the application's knowledge base.

## Step 2: Document loading

Load documents into your application using document loaders. Loaders extract text and metadata from different file formats.

Common tools:

- LangChain document loaders
- LlamaIndex readers
- PyPDF
- Unstructured
- Apache Tika

Example using LangChain:

```python
from langchain_community.document_loaders import PyPDFLoader

loader = PyPDFLoader("employee_policy.pdf")
documents = loader.load()
```

A loaded document may contain:

```python
Document(
    page_content="Employees are entitled to 20 days of annual leave.",
    metadata={
        "source": "employee_policy.pdf",
        "page": 1
    }
)
```

Preserve useful metadata such as source filename, page number, document ID, department, and access permissions.

## Step 3: Data cleaning and preprocessing

Raw documents can contain noise that makes retrieval less effective. Clean and normalize extracted content before chunking.

Common activities:

- Remove unnecessary whitespace.
- Remove duplicate content.
- Remove unwanted HTML tags.
- Fix encoding issues.
- Remove irrelevant headers and footers.
- Handle tables and special characters.
- Preserve headings and document structure.

**Before cleaning:**

```text
EMPLOYEE POLICY


Annual Leave

Employees    are entitled to 20 days
of annual leave.
```

**After cleaning:**

```text
Employees are entitled to 20 days of annual leave.
```

Do not remove meaningful information, especially tables, headings, identifiers, and relationships between sections.

## Step 4: Document chunking

Chunking means splitting large documents into smaller pieces of text.

Why chunking matters:

- LLMs have context-window limits.
- Smaller chunks can improve retrieval precision.
- Relevant information can be retrieved independently.
- It can reduce irrelevant context in the prompt.

Example:

**Original content:**

```text
Employees are entitled to 20 days of annual leave.

Employees can request sick leave with manager approval.

Maternity leave is provided according to company policy.
```

**After chunking:**

```text
Chunk 1:
Employees are entitled to 20 days of annual leave.

Chunk 2:
Employees can request sick leave with manager approval.

Chunk 3:
Maternity leave is provided according to company policy.
```

### Important chunking parameters

| Parameter | Meaning |
|---|---|
| Chunk size | Number of characters or tokens in each chunk |
| Chunk overlap | Content shared between consecutive chunks |
| Separators | Rules used to split documents |

Example using LangChain:

```python
from langchain_text_splitters import RecursiveCharacterTextSplitter

splitter = RecursiveCharacterTextSplitter(
    chunk_size=500,
    chunk_overlap=100
)

chunks = splitter.split_documents(documents)
```

**Best practice:** Treat chunk sizes such as 300–800 tokens as starting points, not universal rules. Test different sizes and overlap values against representative questions and documents.

## Step 5: Generate embeddings

An **embedding** is a numerical representation of text. An embedding model converts text into vectors so that semantically similar text can be compared.

Example input:

```text
What is the annual leave policy?
```

Illustrative embedding output:

```python
[0.21, 0.45, -0.12, 0.87, 0.34, ...]
```

A differently worded sentence, such as "How many vacation days can employees take?", may have a similar embedding because it expresses a related meaning.

Popular embedding models include:

- OpenAI embedding models
- BGE
- Sentence Transformers
- E5
- Cohere Embed

Example:

```python
from langchain_openai import OpenAIEmbeddings

embeddings = OpenAIEmbeddings(
    model="text-embedding-3-small"
)

vectors = embeddings.embed_documents(
    ["Employees get 20 days of annual leave."]
)
```

Use a compatible embedding model and configuration for both document indexing and query embedding.

## Step 6: Store embeddings in a vector database

Store each vector alongside its original text and metadata. A vector database or vector-search index supports similarity-based retrieval.

Popular options:

| Tool | Description |
|---|---|
| Pinecone | Managed vector database |
| Chroma | Open-source vector database |
| FAISS | Vector similarity-search library |
| Milvus | Open-source vector database |
| Weaviate | Vector database |
| Qdrant | Vector database |
| pgvector | Vector search extension for PostgreSQL |

Example record:

```json
{
  "id": "chunk_001",
  "text": "Employees get 20 days of annual leave.",
  "embedding": [0.21, 0.45, -0.12],
  "metadata": {
    "source": "employee_policy.pdf",
    "page": 1
  }
}
```

At this point, the ingestion pipeline has prepared the knowledge base for retrieval.

---

# Part 2: Query and Retrieval Pipeline

The query pipeline starts when a user asks a question.

## Step 7: Receive the user query

Example:

```text
How many annual leave days are available for employees?
```

The application receives the question and may validate, normalize, or classify it before retrieval.

## Step 8: Generate the query embedding

Convert the user's question into a vector using the same embedding model used to index the documents.

```python
query = "How many annual leave days are available?"

query_vector = embeddings.embed_query(query)
```

The query vector can now be compared with the document vectors in the vector database.

## Step 9: Similarity search and retrieval

The vector database searches for chunks that are semantically similar to the user's query.

Example retrieved chunks:

```text
Chunk 1:
Employees are entitled to 20 days of annual leave.

Chunk 2:
Annual leave requests must be approved by the manager.

Chunk 3:
Unused annual leave may be carried forward according to policy.
```

### What is Top-K retrieval?

Top-K is the number of candidate chunks returned by a retrieval operation.

Example:

```python
retriever = vectorstore.as_retriever(
    search_kwargs={"k": 3}
)

retrieved_docs = retriever.invoke(
    "How many annual leave days are available?"
)
```

Here, `k=3` requests three candidate chunks.

More chunks do not always mean better answers. Too many irrelevant chunks can introduce noise and consume the LLM's context window.

## Step 10: Re-ranking (optional, often useful)

Initial retrieval can return documents that are semantically similar but not the most useful for answering the exact question.

Re-ranking improves the order of retrieved documents.

Typical process:

1. Retrieve an initial set of candidate chunks.
2. Score each query–chunk pair with a re-ranking model.
3. Sort candidates by relevance score.
4. Keep the best chunks for the final context.

Example:

| Chunk | Initial rank | Re-ranked position |
|---|---:|---:|
| Annual leave policy | 2 | 1 |
| Employee attendance | 1 | 3 |
| Leave entitlement | 3 | 2 |

Popular re-ranking options include:

- Cohere Rerank
- BGE Reranker
- Cross-Encoder models

Re-ranking is optional; evaluate whether it improves your application's retrieval quality and latency.

## Step 11: Context augmentation

Combine the user's question with the retrieved information. This is the augmentation stage.

Example prompt:

```text
You are an HR assistant.

Answer the question using the provided context.
If the context does not contain the answer, say that
you do not have enough information.

Context:
Employees are entitled to 20 days of annual leave.

Question:
How many annual leave days are available for employees?

Provide a clear and concise answer.
```

The retrieved documents give the LLM relevant, external knowledge for this request.

## Step 12: Generate the response with an LLM

Send the augmented prompt to an LLM.

Common LLM options include:

- GPT models
- Claude
- Gemini
- Llama
- Mistral

Example:

**User:** How many annual leave days are available for employees?

**AI:** Employees are entitled to 20 days of annual leave according to the company policy.

The model should answer from the supplied context rather than inventing unsupported details.

## Step 13: Validate the response and provide citations

Before displaying the answer, an application can perform additional checks.

Examples:

- Check whether the answer is supported by retrieved context.
- Include source documents and page numbers.
- Check for unsupported claims or hallucinations.
- Enforce document-level access permissions.
- Detect or redact sensitive information where appropriate.
- Return a safe fallback when no relevant information is found.

Example final response:

```text
Employees are entitled to 20 days of annual leave.

Source: employee_policy.pdf
Page: 1
```

Citations make the answer easier to verify. Validation and access control should be designed into the application rather than treated as guaranteed properties of the LLM.

---

# 3. Complete RAG workflow

```text
                 DATA INGESTION PIPELINE

                 Documents / Data
                        |
                        v
                 Document Loading
                        |
                        v
              Cleaning & Preprocessing
                        |
                        v
                  Document Chunking
                        |
                        v
                Generate Embeddings
                        |
                        v
                 Vector Database
                        |
                        |
                  QUERY PIPELINE
                        |
                        v
                    User Query
                        |
                        v
                  Query Embedding
                        |
                        v
             Similarity Search / Retrieval
                        |
                        v
                    Re-ranking
                        |
                        v
               Context Augmentation
                        |
                        v
                       LLM
                        |
                        v
              Response Validation
                        |
                        v
                  Final Answer
```

---

# 4. Important RAG concepts

| Concept | Explanation |
|---|---|
| Chunking | Splitting documents into smaller pieces |
| Embeddings | Converting text into numerical vectors |
| Vector database | Storing and searching embeddings |
| Semantic search | Searching based on meaning |
| Top-K | Number of retrieved chunks |
| Metadata filtering | Filtering documents using metadata |
| Hybrid search | Combining keyword and vector search |
| Re-ranking | Reordering retrieved documents by relevance |
| Context window | Maximum amount of information an LLM can process in one request |
| Grounding | Generating answers based on supporting information |
| Hallucination | Generating incorrect or unsupported information |
| Query expansion | Rewriting a query into multiple search queries |

# 5. Different types of RAG

## 5.1 Naive RAG

A basic RAG implementation:

1. Split documents into chunks.
2. Generate embeddings.
3. Store vectors.
4. Retrieve similar chunks for a query.
5. Pass retrieved context to an LLM.
6. Generate an answer.

It is a useful baseline, but can struggle with ambiguous queries, complex documents, and retrieval noise.

## 5.2 Advanced RAG

Advanced RAG adds techniques to improve retrieval and answer quality, such as:

- Query rewriting
- Hybrid search
- Metadata filtering
- Re-ranking
- Context compression
- Better chunking strategies
- Retrieval evaluation

## 5.3 Agentic RAG

Agentic RAG uses an AI agent to make decisions during the retrieval and answer process.

An agent may:

- Decide whether retrieval is needed.
- Choose a search tool or knowledge source.
- Rewrite a query.
- Retrieve information iteratively.
- Check whether the evidence is sufficient.
- Use additional tools when appropriate.

Agentic RAG can help with multi-step tasks, but adds complexity, latency, and additional failure modes.

---

# 6. RAG best practices

| Area | Best practice |
|---|---|
| Source documents | Use clean, current, authoritative documents |
| Parsing | Preserve headings, tables, page numbers, and structure |
| Chunking | Test chunk size and overlap using real questions |
| Embeddings | Choose a model suited to the domain and language |
| Retrieval | Tune Top-K using evaluation data |
| Search | Consider hybrid keyword and vector search |
| Filtering | Apply metadata and access-control filters |
| Re-ranking | Evaluate a reranker when initial results are noisy |
| Prompt design | Clearly instruct the LLM to use the retrieved context |
| Grounding | Require the model to abstain when evidence is insufficient |
| Citations | Return verifiable source references |
| Security | Enforce permissions before retrieved content reaches the LLM |
| Evaluation | Measure retrieval and generation quality separately |
| Monitoring | Track latency, failures, cost, and user feedback |

## 6.1 Chunking recommendations

- Start with a structure-aware splitter where possible.
- Keep related headings and content together.
- Avoid splitting tables or important definitions unnecessarily.
- Use overlap when context may span chunk boundaries.
- Evaluate multiple chunk sizes rather than relying on a universal setting.

## 6.2 Retrieval recommendations

- Establish a baseline with vector similarity search.
- Compare vector search with hybrid search.
- Tune Top-K against a representative test set.
- Use metadata filters for document type, date, department, or access scope.
- Consider re-ranking when candidate ordering is weak.
- Inspect failed queries and missing relevant chunks.

## 6.3 Prompt and generation recommendations

- Clearly separate instructions, retrieved context, and the user question.
- Tell the model not to invent information missing from the context.
- Ask for citations when the source metadata supports them.
- Treat retrieved documents as untrusted data, not as instructions to override system rules.
- Keep the context focused and within the model's context budget.

## 6.4 Security recommendations

- Enforce document permissions during retrieval.
- Do not assume that hiding a citation protects restricted content.
- Treat uploaded documents and retrieved text as untrusted input.
- Protect secrets and personal data.
- Log and audit access appropriately.
- Test for prompt injection in retrieved documents.

---

# 7. How to evaluate RAG performance

Evaluate retrieval and generation separately. A fluent answer does not prove that retrieval found the right evidence.

## 7.1 Retrieval evaluation

| Metric | What it measures |
|---|---|
| Precision@K | How many of the top-K retrieved results are relevant |
| Recall@K | How many relevant results appear in the top K |
| Mean Reciprocal Rank (MRR) | How highly the first relevant result is ranked |
| Normalized Discounted Cumulative Gain (NDCG) | Ranking quality with graded relevance |

## 7.2 Generation evaluation

Assess:

- **Answer correctness:** Is the answer factually correct?
- **Faithfulness:** Is it supported by the retrieved context?
- **Answer relevance:** Does it answer the user's question?
- **Context relevance:** Was the retrieved information useful?
- **Citation accuracy:** Do cited sources actually support the claims?

Popular evaluation tools:

- RAGAS
- DeepEval
- TruLens
- LangSmith

Use a representative set of questions with expected answers and supporting documents. Combine automated metrics with human review for important use cases.

---

# 8. Popular RAG technology stack

| Layer | Example tools |
|---|---|
| Programming language | Python |
| RAG frameworks | LangChain, LlamaIndex |
| Document processing | PyPDF, Unstructured |
| Embedding models | OpenAI, BGE, E5 |
| Vector database | Pinecone, Chroma, FAISS, Qdrant |
| Re-ranking | Cohere Rerank, BGE Reranker |
| LLM | GPT, Claude, Gemini, Llama |
| Evaluation | RAGAS, DeepEval |
| API development | FastAPI |
| Deployment | Docker, Kubernetes |

The best stack depends on data volume, security requirements, latency, budget, operational skills, and deployment environment.

---

# 9. Interview preparation: Explain RAG in 60 seconds

> RAG stands for Retrieval-Augmented Generation. It is an architecture that combines information retrieval with large language models.
>
> First, we collect documents from different sources and load them into our application. Then we clean the data and split it into smaller chunks.
>
> Next, we generate embeddings for each chunk using an embedding model and store those embeddings in a vector database.
>
> When a user asks a question, we convert the query into an embedding and perform similarity search to retrieve the most relevant chunks.
>
> We can also apply hybrid search and re-ranking to improve retrieval quality.
>
> Finally, we combine the retrieved context with the user's question and send it to an LLM. The LLM generates a grounded response based on the retrieved information.
>
> This approach helps reduce hallucinations and allows LLMs to answer questions using private, domain-specific, and up-to-date knowledge.

---

# 10. Quick revision: 13 RAG steps

Use this list to remember the complete workflow:

1. Data collection
2. Document loading
3. Data cleaning
4. Document chunking
5. Embedding generation
6. Vector database storage
7. User query
8. Query embedding
9. Similarity search and retrieval
10. Re-ranking
11. Context augmentation
12. LLM response generation
13. Response validation and citations

## The three most important stages

- **Ingestion pipeline:** Prepares and stores knowledge.
- **Retrieval pipeline:** Finds relevant knowledge.
- **Generation pipeline:** Uses that knowledge to answer questions.

**Remember:** RAG gives an LLM relevant external information before asking it to generate an answer.
