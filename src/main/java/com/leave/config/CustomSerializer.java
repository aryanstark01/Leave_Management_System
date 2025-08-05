package com.leave.config;

import com.fasterxml.jackson.core.JsonGenerator;
import com.fasterxml.jackson.databind.JsonSerializer;
import com.fasterxml.jackson.databind.SerializerProvider;
import org.hibernate.proxy.HibernateProxy;

import java.io.IOException;

public class CustomSerializer extends JsonSerializer<Object> {
    
    @Override
    public void serialize(Object value, JsonGenerator gen, SerializerProvider serializers) throws IOException {
        if (value instanceof HibernateProxy) {
            
            HibernateProxy proxy = (HibernateProxy) value;
            Object target = proxy.getHibernateLazyInitializer().getImplementation();
            if (target != null) {
                gen.writeObject(target);
            } else {
                gen.writeNull();
            }
        } else {
            gen.writeObject(value);
        }
    }
} 