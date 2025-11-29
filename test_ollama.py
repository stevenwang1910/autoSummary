import requests
import json

def test_ollama_connection():
    """
    测试Ollama服务连接
    """
    url = "http://localhost:11434/api/generate"
    
    payload = {
        "model": "qwen3:0.6b",
        "prompt": "你好，Ollama！",
        "stream": False
    }
    
    try:
        print(f"正在测试连接到Ollama服务: {url}")
        response = requests.post(url, json=payload, timeout=60)
        response.raise_for_status()
        
        print(f"连接成功！状态码: {response.status_code}")
        
        result = response.json()
        print(f"模型返回结果: {result.get('response', '')}")
        
        return True
    except requests.exceptions.RequestException as e:
        print(f"连接失败: {str(e)}")
        if hasattr(e, 'response') and e.response is not None:
            print(f"响应内容: {e.response.text}")
        return False
    except json.JSONDecodeError as e:
        print(f"解析响应失败: {str(e)}")
        return False

if __name__ == "__main__":
    test_ollama_connection()