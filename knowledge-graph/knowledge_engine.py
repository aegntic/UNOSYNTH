"""
Universal Knowledge Engine - Elastic Hybrid Search + Synthesis
Core component for storing, searching, and synthesizing knowledge
"""

import json
import time
from typing import Dict, List, Any, Optional
from elasticsearch import Elasticsearch
from sentence_transformers import SentenceTransformer
import numpy as np

class UniversalKnowledgeEngine:
    def __init__(self, elastic_host: str = "localhost:9200", model_name: str = "all-MiniLM-L6-v2"):
        self.es = Elasticsearch([elastic_host])
        self.embedding_model = SentenceTransformer(model_name)
        self.index_name = "universal_knowledge"
        
        # Initialize the index with hybrid search capabilities
        self._create_hybrid_index()
    
    def _create_hybrid_index(self):
        """Create Elastic index optimized for hybrid search (keyword + vector)"""
        if not self.es.indices.exists(index=self.index_name):
            mapping = {
                "mappings": {
                    "properties": {
                        "content": {
                            "type": "text",
                            "analyzer": "standard"
                        },
                        "content_vector": {
                            "type": "dense_vector",
                            "dims": 384  # all-MiniLM-L6-v2 dimension
                        },
                        "metadata": {
                            "type": "object",
                            "properties": {
                                "source": {"type": "keyword"},
                                "domain": {"type": "keyword"},
                                "confidence": {"type": "float"},
                                "timestamp": {"type": "date"},
                                "entities": {"type": "keyword"}
                            }
                        },
                        "relationships": {
                            "type": "nested",
                            "properties": {
                                "type": {"type": "keyword"},
                                "target_id": {"type": "keyword"},
                                "strength": {"type": "float"}
                            }
                        }
                    }
                }
            }
            self.es.indices.create(index=self.index_name, body=mapping)
    
    def ingest_knowledge(self, content: str, metadata: Dict[str, Any]) -> str:
        """Ingest a piece of knowledge with vector embeddings"""
        
        # Generate vector embedding
        embedding = self.embedding_model.encode(content).tolist()
        
        # Extract entities (simple implementation - could use NER)
        entities = self._extract_entities(content)
        
        document = {
            "content": content,
            "content_vector": embedding,
            "metadata": {
                **metadata,
                "entities": entities,
                "timestamp": time.time() * 1000
            },
            "relationships": []
        }
        
        # Index the document
        result = self.es.index(index=self.index_name, document=document)
        return result['_id']
    
    def hybrid_search(self, query: str, domains: List[str] = None, k: int = 10) -> List[Dict]:
        """Perform hybrid search combining keyword and vector search"""
        
        # Generate query embedding
        query_embedding = self.embedding_model.encode(query).tolist()
        
        # Build hybrid search query
        search_body = {
            "query": {
                "bool": {
                    "should": [
                        # Vector similarity search
                        {
                            "script_score": {
                                "query": {"match_all": {}},
                                "script": {
                                    "source": "cosineSimilarity(params.query_vector, 'content_vector') + 1.0",
                                    "params": {"query_vector": query_embedding}
                                }
                            }
                        },
                        # Keyword search
                        {
                            "multi_match": {
                                "query": query,
                                "fields": ["content", "metadata.entities"],
                                "boost": 0.5
                            }
                        }
                    ]
                }
            },
            "size": k
        }
        
        # Add domain filter if specified
        if domains:
            search_body["query"]["bool"]["filter"] = [
                {"terms": {"metadata.domain": domains}}
            ]
        
        results = self.es.search(index=self.index_name, body=search_body)
        
        return [
            {
                "id": hit["_id"],
                "score": hit["_score"],
                "content": hit["_source"]["content"],
                "metadata": hit["_source"]["metadata"]
            }
            for hit in results["hits"]["hits"]
        ]
    
    def create_knowledge_graph(self, query: str) -> Dict[str, Any]:
        """Create a knowledge graph from search results"""
        
        search_results = self.hybrid_search(query, k=20)
        
        # Build graph structure
        graph = {
            "nodes": [],
            "edges": [],
            "central_concepts": []
        }
        
        # Extract entities and relationships
        for result in search_results:
            # Add node for each result
            node_id = result["id"]
            graph["nodes"].append({
                "id": node_id,
                "label": result["metadata"].get("title", result["content"][:100]),
                "type": result["metadata"].get("domain", "unknown"),
                "score": result["score"]
            })
            
            # Extract entities and create connections
            entities = result["metadata"].get("entities", [])
            for entity in entities:
                graph["nodes"].append({
                    "id": f"entity_{entity}",
                    "label": entity,
                    "type": "entity",
                    "score": 0.5
                })
                
                graph["edges"].append({
                    "source": node_id,
                    "target": f"entity_{entity}",
                    "relationship": "contains"
                })
        
        # Deduplicate nodes
        graph["nodes"] = list({node["id"]: node for node in graph["nodes"]}.values())
        
        return graph
    
    def _extract_entities(self, text: str) -> List[str]:
        """Simple entity extraction - in production, use spaCy or similar"""
        # This is a simplified implementation
        # In production, integrate with proper NER
        entities = []
        words = text.split()
        
        # Extract potential entities (capitalized words, technical terms)
        for word in words:
            if (word[0].isupper() and len(word) > 2) or any(char.isdigit() for char in word):
                entities.append(word.strip(',.!?'))
        
        return list(set(entities))[:10]  # Limit to top 10 entities

# Example usage
if __name__ == "__main__":
    engine = UniversalKnowledgeEngine()
    
    # Test ingestion
    test_data = {
        "content": "Climate change is primarily caused by greenhouse gas emissions from human activities.",
        "metadata": {
            "source": "scientific_paper",
            "domain": "climate_science",
            "confidence": 0.95,
            "title": "IPCC Climate Report"
        }
    }
    
    doc_id = engine.ingest_knowledge(**test_data)
    print(f"Ingested document with ID: {doc_id}")
    
    # Test search
    results = engine.hybrid_search("climate change causes")
    print(f"Found {len(results)} results")
    
    # Test knowledge graph
    graph = engine.create_knowledge_graph("climate change")
    print(f"Knowledge graph: {len(graph['nodes'])} nodes, {len(graph['edges'])} edges")
